"use client";
import Button from "@/components/Button/Button";
import Field from "@/components/Field/Field";
import Text from "@/components/Text/Text";
import Link from "next/link";
import { useActionState, useReducer, useState } from "react";
import { signupAction, type AuthActionState } from "@/app/actions/auth";
import Feedback from "@/components/Feedback/Feedback";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";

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

const initialState: AuthActionState = { error: null, message: null };

export default function SignupPage() {
  const [errorState, dispatch] = useReducer(fieldErrorReducer, {
    email: null,
    password: null,
    confirmPassword: null,
  });

  const [state, formAction, pending] = useActionState(signupAction, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  function handleSubmit(formData: FormData) {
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

    formAction(formData);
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
          {state.message && (
            <Feedback type={state.error ? "error" : "success"} message={state.message} />
          )}

          <form action={handleSubmit} noValidate className="flex flex-col gap-5">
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
                type={showPassword ? "text" : "password"}
                label="Password"
                placeholder="Enter password"
                className="w-full"
                id="password"
                name="password"
                error={errorState.password ? true : false}
                endAdornment={
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="flex items-center text-on-surface-variant hover:text-on-surface"
                  >
                    <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                  </button>
                }
              />
              {errorState.password && (
                <Text type="caption" className="text-error">
                  {errorState.password}
                </Text>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Field
                type={showConfirmPassword ? "text" : "password"}
                label="Confirm Password"
                placeholder="Re-enter password"
                className="w-full"
                name="confirmPassword"
                id="confirmPassword"
                error={errorState.confirmPassword ? true : false}
                endAdornment={
                  <button
                    type="button"
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="flex items-center text-on-surface-variant hover:text-on-surface"
                  >
                    <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />
                  </button>
                }
              />
              {errorState.confirmPassword && (
                <Text type="caption" className="text-error">
                  {errorState.confirmPassword}
                </Text>
              )}
            </div>
            <Button variant="primary" type="submit" disabled={pending}>
              Sign up {pending ? "..." : ""}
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
