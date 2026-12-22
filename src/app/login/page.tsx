"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import Text from "@/components/Text/Text";
import Field from "@/components/Field/Field";
import Feedback from "@/components/Feedback/Feedback";
import Button from "@/components/Button/Button";
import { loginAction, type AuthActionState } from "@/app/actions/auth";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";

export const dynamic = "force-dynamic";

const initialState: AuthActionState = { error: null, message: null };

export default function LoginPage() {
  const [errorField, setErrorField] = useState<string[]>([]);
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(form: FormData) {
    const required: string[] = [];
    for (const [key, value] of form.entries()) {
      if (String(value).length === 0) {
        required.push(key);
      }
    }

    setErrorField(required);
    if (required.length > 0) return;

    formAction(form);
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="flex h-20 flex-col justify-center px-6 tablet:px-12">
        <Text type="subheadline" className="text-primary">
          event planner
        </Text>
      </header>

      <main className="justify-center gap-16 p-6 tablet:p-12 desktop:flex">
        <div className="hidden w-120 flex-col items-start gap-6 rounded-xlarge bg-secondary p-10 desktop:flex">
          <Text type="caption" className="text-on-secondary">
            A LITTLE PLANNING, GREAT EVENT.
          </Text>
          <Text type="display" className="text-on-secondary">
            Your next event start here.&nbsp;
          </Text>
          <Text type="body" className="text-on-secondary">
            Create it, make it happend.
          </Text>
        </div>

        <div className="flex flex-col gap-6 tablet:w-120 tablet:rounded-large tablet:bg-surface tablet:p-8 desktop:w-140">
          <div className="flex flex-col gap-2">
            <h1>
              <Text type="title" className="text-on-surface">
                Welcome back
              </Text>
            </h1>
            <Text type="body" className="text-on-surface-variant">
              Log in to manage your events
            </Text>
          </div>

          {state.error && <Feedback type="error" message={state.message ?? "Unable to log in."} />}

          <form action={handleSubmit} noValidate className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <Field
                id="email"
                name="email"
                type="text"
                label="Email"
                placeholder="you@example.com"
                className="w-full"
                error={errorField.includes("email")}
                required
              />
              {errorField.includes("email") && (
                <Text type="caption" className="text-error">
                  Enter your email address.
                </Text>
              )}
            </div>
            <div className="flex flex-col gap-1">
              <Field
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                label="Password"
                placeholder="Enter password"
                className="w-full"
                error={errorField.includes("password")}
                required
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
              {errorField.includes("password") && (
                <Text type="caption" className="text-error">
                  Enter your password.
                </Text>
              )}
            </div>
            <Button variant="primary" type="submit" disabled={pending}>
              {pending ? "Logging in ..." : "Log in"}
            </Button>
          </form>
          <div className="mt-6 flex flex-col gap-1">
            <Text type="body" className="text-on-surface-variant">
              New to Event Planner?
            </Text>
            <Link href="/signup" className="text-primary">
              Create an account
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
