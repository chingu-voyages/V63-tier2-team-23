"use client";
import Button from "@/components/Button/Button";
import Field from "@/components/Field/Field";
import Text from "@/components/Text/Text";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useReducer, type FormEvent, useEffect } from "react";
import { authSelector } from "@/store/slice/auth";
import { useSelector, useDispatch } from "react-redux";
import { signUp } from "@/store/slice/auth/actions";
import { AppDispatch } from "@/store";

type FieldErrorState = {
  email: string | null;
  password: string | null;
  confirmPassword: string | null;
};

type ErrorAction =
  | {
      type: "USER_ALREADY_EXIST";
    }
  | {
      type: "SET_ERRORS";
      payload: FieldErrorState;
    };

function fieldErrorReducer(state: FieldErrorState, action: ErrorAction): FieldErrorState {
  switch (action.type) {
    case "USER_ALREADY_EXIST":
      return {
        email: "An account with this email already exists.",
        password: null,
        confirmPassword: null,
      };
    case "SET_ERRORS":
      return action.payload;
  }
}

export default function SignupPage() {
  const { status, error, initialized } = useSelector(authSelector);
  const router = useRouter();
  const actionDispatch = useDispatch<AppDispatch>();

  const [errorState, dispatch] = useReducer(fieldErrorReducer, {
    email: null,
    password: null,
    confirmPassword: null,
  });

  useEffect(() => {
    if (error === "user_already_exists") {
      dispatch({ type: "USER_ALREADY_EXIST" });
    }
  }, [error]);

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/events");
    }
  }, [router, status]);

  if (!initialized || status === "authenticated") {
    return null;
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const form = {
      email: String(formData.get("email") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
      confirmPassword: String(formData.get("confirmPassword") ?? ""),
    };

    const errors: FieldErrorState = {
      email: null,
      password: null,
      confirmPassword: null,
    };
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!form.email) {
      errors.email = "Enter your email address.";
    } else if (!emailRegex.test(form.email)) {
      errors.email = "Enter a valid email address.";
    }

    if (!form.password) {
      errors.password = "Enter a password of at least 8 characters.";
    } else if (form.password.length < 8) {
      errors.password = "Use at least 8 characters.";
    }

    if (!form.confirmPassword) {
      errors.confirmPassword = "Confirm your password.";
    } else if (form.password && form.confirmPassword !== form.password) {
      errors.confirmPassword = "Re-enter the same password.";
    }

    const hasErrors = Object.values(errors).some((error) => error !== null);

    dispatch({ type: "SET_ERRORS", payload: errors });

    if (hasErrors) return;

    actionDispatch(signUp({ email: form.email as string, password: form.password }));
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="flex h-20 flex-col justify-center px-6 tablet:px-12">
        <Text type="subheadline" className="text-primary">
          event planner
        </Text>
      </header>
      <main className="mx-auto max-w-[1152px] justify-center gap-16 p-6 tablet:p-12 desktop:flex">
        <div className="hidden w-120 flex-col items-start gap-6 rounded-xlarge bg-secondary p-10 desktop:flex">
          <Text type="caption" className="text-on-secondary">
            A LITTLE PLANNING. A GREAT EVENT.
          </Text>
          <Text type="display" className="text-on-secondary">
            Bring people together.&nbsp;
          </Text>
          <Text type="body" className="text-on-secondary">
            Create it. Make it happen.
          </Text>
        </div>
        <div className="flex flex-col gap-6 tablet:w-120 tablet:rounded-large tablet:bg-surface tablet:p-8">
          <div className="flex flex-col gap-y-2">
            <h1>
              <Text type="title" className="text-on-surface">
                Create your account
              </Text>
            </h1>
            <Text type="body" className="text-on-surface-variant">
              Start planning your first event.
            </Text>
          </div>
          <form noValidate className="flex flex-col gap-5" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-2">
              <Field
                label="Email"
                placeholder="you@example.com"
                className="w-full"
                id="email"
                name="email"
                error={errorState.email ? true : false}
              />
              {errorState.email && (
                <Text type="caption" className="text-error">
                  {errorState.email}
                </Text>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Field
                type="password"
                label="Password"
                placeholder="Enter password"
                className="w-full"
                id="password"
                name="password"
                error={errorState.password ? true : false}
              />
              {errorState.password && (
                <Text type="caption" className="text-error">
                  {errorState.password}
                </Text>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Field
                type="password"
                label="Confirm Password"
                placeholder="Re-enter password"
                className="w-full"
                name="confirmPassword"
                id="confirmPassword"
                error={errorState.confirmPassword ? true : false}
              />
              {errorState.confirmPassword && (
                <Text type="caption" className="text-error">
                  {errorState.confirmPassword}
                </Text>
              )}
            </div>
            <Button variant="primary" type="submit" disabled={status === "loading"}>
              Sign up {status === "loading" ? "..." : ""}
            </Button>
          </form>
          <div className="mt-6 flex flex-col gap-1">
            <Text type="body" className="text-on-surface-variant">
              Already have an account?
            </Text>
            <Link href="/login">
              <Text type="label" className="text-primary">
                Log in
              </Text>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
