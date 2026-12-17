import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { CheckCircle2, MailWarning, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PageHeading from "@/components/PageHeading";
import { useAuth } from "@/context/AuthContext";
import { authErrorMessage } from "@/lib/authErrors";
import { EMAIL_DOMAIN_MESSAGE, isInstitutionalEmail } from "@/lib/validators";

// Shown when someone is signed in but has not verified their email yet.
function VerifyPanel() {
  const { user, resendVerification, refreshUser, logout } = useAuth();
  const [message, setMessage] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  async function run(action, onDone) {
    setBusy(true);
    setMessage({ type: "", text: "" });
    try {
      onDone(await action());
    } catch (err) {
      setMessage({ type: "error", text: authErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4">
      <Alert variant="destructive">
        <MailWarning />
        <div>
          <AlertTitle>Verify your email to continue</AlertTitle>
          <AlertDescription>
            <p>
              {user.email} has not been verified yet. Open the link we emailed you, then check again.
            </p>
          </AlertDescription>
        </div>
      </Alert>
      {message.text && (
        <Alert variant={message.type === "ok" ? "success" : "destructive"}>
          {message.type === "ok" ? <CheckCircle2 /> : <TriangleAlert />}
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}
      <Button
        disabled={busy}
        onClick={() =>
          run(refreshUser, (verified) => {
            if (!verified) setMessage({ type: "error", text: "Your email is still unverified. Open the link in your inbox first." });
          })
        }
      >
        I have verified my email
      </Button>
      <Button
        variant="outline"
        disabled={busy}
        onClick={() =>
          run(resendVerification, () => setMessage({ type: "ok", text: "A new verification email is on its way." }))
        }
      >
        Resend verification email
      </Button>
      <Button variant="ghost" disabled={busy} onClick={logout}>
        Sign out
      </Button>
    </div>
  );
}

export default function Login() {
  const { user, loading, isAllowed, login, logout } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading) return null;
  if (isAllowed) return <Navigate to={location.state?.from || "/dashboard"} replace />;

  const wrongDomain = user && !isInstitutionalEmail(user.email);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!isInstitutionalEmail(email)) return setError(EMAIL_DOMAIN_MESSAGE);
    if (!password) return setError("Enter your password.");

    setBusy(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  let body;
  if (wrongDomain) {
    body = (
      <div className="grid gap-4">
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertDescription>{EMAIL_DOMAIN_MESSAGE}</AlertDescription>
        </Alert>
        <Button variant="outline" onClick={logout}>
          Sign out
        </Button>
      </div>
    );
  } else if (user) {
    body = <VerifyPanel />;
  } else {
    body = (
      <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
        {location.state?.from && !error && (
          <Alert>
            <TriangleAlert />
            <AlertDescription>Sign in with your verified institutional email to open that page.</AlertDescription>
          </Alert>
        )}
        {error && (
          <Alert variant="destructive">
            <TriangleAlert />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <div className="grid gap-2">
          <Label htmlFor="login-email">Institutional email</Label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="name@iiuc.ac.bd"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="login-password">Password</Label>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <Button type="submit" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHeading title="Sign in" description="Use the @ac.bd or @gmail.com email you registered with." />
      <Card>
        <CardHeader>
          <CardTitle>Welcome back</CardTitle>
          <CardDescription>Your bugs are waiting after you sign in.</CardDescription>
        </CardHeader>
        <CardContent>{body}</CardContent>
      </Card>
    </div>
  );
}
