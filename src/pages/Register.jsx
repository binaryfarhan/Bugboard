import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PageHeading from "@/components/PageHeading";
import { useAuth } from "@/context/AuthContext";
import { authErrorMessage } from "@/lib/authErrors";
import { EMAIL_DOMAIN_MESSAGE, isInstitutionalEmail } from "@/lib/validators";

export default function Register() {
  const { isAllowed, register } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [busy, setBusy] = useState(false);

  if (isAllowed) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!isInstitutionalEmail(email)) return setError(EMAIL_DOMAIN_MESSAGE);
    if (password.length < 8) return setError("Choose a password with at least 8 characters.");
    if (password !== confirm) return setError("The two passwords do not match.");

    setBusy(true);
    try {
      await register(email, password);
      setSentTo(email.trim());
      setPassword("");
      setConfirm("");
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHeading title="Create your account" description="Registration is open to @gmail.com & @ac.bd email addresses." />
      <Card>
        <CardHeader>
          <CardTitle>Register</CardTitle>
          <CardDescription>We will email you a link to verify your address.</CardDescription>
        </CardHeader>
        <CardContent>
          {sentTo ? (
            <div className="grid gap-4">
              <Alert variant="success">
                <CheckCircle2 />
                <div>
                  <AlertTitle>Check your inbox</AlertTitle>
                  <AlertDescription>
                    <p>
                      We sent a verification link to {sentTo}. Open it, then sign in. Look in your spam
                      folder if it does not arrive within a few minutes.
                    </p>
                  </AlertDescription>
                </div>
              </Alert>
              <Button asChild>
                <Link to="/login">Go to sign in</Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
              {error && (
                <Alert variant="destructive">
                  <TriangleAlert />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="grid gap-2">
                <Label htmlFor="register-email">Institutional email</Label>
                <Input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@gmail.com or name@iiuc.ac.bd"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="register-password">Password</Label>
                <Input
                  id="register-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="register-confirm">Confirm password</Label>
                <Input
                  id="register-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={busy}>
                {busy ? "Creating account…" : "Create account"}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Already registered?{" "}
                <Link to="/login" className="font-medium text-primary hover:underline">
                  Sign in
                </Link>
              </p>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
