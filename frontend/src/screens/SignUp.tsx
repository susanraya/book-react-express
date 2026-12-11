import * as React from "react";

import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from "@/lib/ui";
import { useNavigate } from "@/lib/navigate";
import { setSessionToken } from "@/lib/api";
import { api } from "@/api/client";

// US-001.3 - Sign-up screen. Creates an account with an email and a password,
// signs the new user in, and surfaces the duplicate-email and required-field
// messages the backend returns.
export default function Screen() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;

    if (!email.trim() || !password) {
      setFormError("Both email and password are required.");
      return;
    }

    setFormError(null);
    setBusy(true);
    try {
      const { data, error } = await api.POST("/auth/signup", {
        body: { email: email.trim(), password },
      });

      if (error) {
        setFormError(error.message);
        return;
      }

      setSessionToken(data.sessionToken);
      navigate("shelves");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create your account</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} noValidate data-testid="signup-form">
            {formError ? (
              <p role="alert" data-testid="signup-error" className="mb-4 text-sm text-red-600">
                {formError}
              </p>
            ) : null}

            <div className="mb-4">
              <Label htmlFor="signup-email">Email address</Label>
              <Input
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={busy}
                data-testid="signup-email"
                className="mt-1"
              />
            </div>

            <div className="mb-4">
              <Label htmlFor="signup-password">Password</Label>
              <Input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
                data-testid="signup-password"
                className="mt-1"
              />
            </div>

            <Button type="submit" disabled={busy} data-testid="signup-submit" className="w-full">
              {busy ? "Creating your account..." : "Create account"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
