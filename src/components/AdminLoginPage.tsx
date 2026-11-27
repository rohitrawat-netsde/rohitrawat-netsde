import { useState, type FormEvent } from 'react';
import { clearLoginError, login, selectLoginError } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { Button, Card, Input } from './ui';

interface AdminLoginPageProps {
  onBackToPortfolio: () => void;
}

export function AdminLoginPage({ onBackToPortfolio }: AdminLoginPageProps) {
  const dispatch = useAppDispatch();
  const error = useAppSelector(selectLoginError);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    dispatch(login({ username, password }));
  };

  return (
    <main className="login-page">
      <Card className="login-card">
        <div className="login-brand">
          <span className="logo-orb" aria-hidden="true">
            <span className="logo-ring" />
            <span className="logo-letters">RR</span>
          </span>
          <div>
            <div className="eyebrow">Restricted Portal</div>
            <h1>Admin Sign In</h1>
          </div>
        </div>

        <p className="login-subtitle">
          Enter your admin credentials to access the Jira Sprints, Azure Task
          Board, and Topic Checklist portal.
        </p>

        <form className="admin-login-form" onSubmit={handleSubmit}>
          <Input
            label="Username"
            autoComplete="username"
            autoFocus
            placeholder="Enter admin username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (error) dispatch(clearLoginError());
            }}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter password"
            value={password}
            error={error ?? undefined}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) dispatch(clearLoginError());
            }}
          />

          <div className="login-actions">
            <Button type="submit" variant="primary">
              Sign in to Portal →
            </Button>
            <Button onClick={onBackToPortfolio}>← Back to Portfolio</Button>
          </div>
        </form>
      </Card>
    </main>
  );
}
