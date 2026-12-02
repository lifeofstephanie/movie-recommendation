import React, { useState } from "react";
import { AuthLayout } from "../components/auth/AuthLayout";
import { Icons } from "../components/ui/icons";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../auth/AuthContext";

export default function SignUp() {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [passwordRequirements, setPasswordRequirements] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    specialChar: false,
  });
  const navigate = useNavigate();
  const { signup } = useAuth();

  const passwordValidators = {
    length: (password) => password.length >= 8,
    uppercase: (password) => /[A-Z]/.test(password),
    lowercase: (password) => /[a-z]/.test(password),
    number: (password) => /\d/.test(password),
    specialChar: (password) => /[!@#$%^&*()_+={}[\]:;"'<>,.?/-]/.test(password),
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);

    setPasswordRequirements({
      length: passwordValidators.length(value),
      uppercase: passwordValidators.uppercase(value),
      lowercase: passwordValidators.lowercase(value),
      number: passwordValidators.number(value),
      specialChar: passwordValidators.specialChar(value),
    });
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    if (!Object.values(passwordRequirements).every((req) => req)) {
      toast.error('Password must be at least 8 characters long, and include uppercase, lowercase, numbers, and special characters.');
      return;
    }

    setIsLoading(true);
    try {
      await signup(email, password, name, rememberMe);
      toast.success('Sign-Up Successful');
      navigate('/');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Sign Up">
      <form onSubmit={handleSignup} className="space-y-6">
        <div className="space-y-3">
          <div>
            <label htmlFor="full-name" className="sr-only">
              Full Name
            </label>
            <input
              id="full-name"
              name="name"
              type="text"
              autoComplete="full-name"
              required
              className="field block w-full"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="email-address" className="sr-only">
              Email address
            </label>
            <input
              id="email-address"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="field block w-full"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="password" className="sr-only">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="field block w-full"
              placeholder="Password"
              value={password}
              onChange={handlePasswordChange}
            />
            <div className="mt-2 text-sm">
              <ul className="space-y-1">
                {Object.keys(passwordRequirements).map((req, idx) => (
                  <li
                    key={idx}
                    className={`flex items-center ${passwordRequirements[req] ? "text-green-500" : "text-red-500"}`}
                  >
                    <span className="mr-2">
                      {passwordRequirements[req] ? "✔" : "✘"}
                    </span>
                    {req === "length" && "At least 8 characters"}
                    {req === "uppercase" && "At least one uppercase letter"}
                    {req === "lowercase" && "At least one lowercase letter"}
                    {req === "number" && "At least one number"}
                    {req === "specialChar" && "At least one special character"}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center">
            <input
              id="remember-me"
              name="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 accent-blue-600"
            />
            <label htmlFor="remember-me" className="ml-2 block whitespace-nowrap text-sm text-slate-700">
              Remember me
            </label>
          </div>

          <div className="text-sm">
            <Link to="/forgot-password" className="font-semibold text-blue-700 hover:underline">
              Forgot your password?
            </Link>
          </div>
        </div>

        <div>
          <button
            type="submit"
            className="primary-action w-full"
            disabled={isLoading}
          >
            {isLoading && <Icons.Spinner className="mr-2 h-4 w-4 animate-spin" />}
            Sign up
          </button>
        </div>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-slate-600">
          Already have an account?{" "}
          <Link to="/signin" className="font-semibold text-blue-700 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
