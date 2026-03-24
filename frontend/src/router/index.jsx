import { createBrowserRouter } from 'react-router-dom';
import { ProtectedRoute } from '../components/ProtectedRoute.jsx';
import { RoleRoute } from '../components/RoleRoute.jsx';
import { RootLayout } from '../components/RootLayout.jsx';
import { DashboardPage } from '../pages/DashboardPage.jsx';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage.jsx';
import { HomePage } from '../pages/HomePage.jsx';
import { JobDetailsPage } from '../pages/JobDetailsPage.jsx';
import { LoginPage } from '../pages/LoginPage.jsx';
import { MessagesPage } from '../pages/MessagesPage.jsx';
import { NotFoundPage } from '../pages/NotFoundPage.jsx';
import { PostJobPage } from '../pages/PostJobPage.jsx';
import { RegisterPage } from '../pages/RegisterPage.jsx';
import { ResetPasswordPage } from '../pages/ResetPasswordPage.jsx';
import { ResumeGeneratorPage } from '../pages/ResumeGeneratorPage.jsx';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <HomePage />
      },
      {
        path: 'login',
        element: <LoginPage />
      },
      {
        path: 'register',
        element: <RegisterPage />
      },
      {
        path: 'forgot-password',
        element: <ForgotPasswordPage />
      },
      {
        path: 'reset-password',
        element: <ResetPasswordPage />
      },
      {
        path: 'jobs/:jobId',
        element: <JobDetailsPage />
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: 'dashboard',
            element: <DashboardPage />
          },
          {
            element: <RoleRoute role="job_seeker" />,
            children: [
              {
                path: 'resume-generator',
                element: <ResumeGeneratorPage />
              },
              {
                path: 'messages',
                element: <MessagesPage />
              }
            ]
          },
          {
            element: <RoleRoute role="recruiter" />,
            children: [
              {
                path: 'post-job',
                element: <PostJobPage />
              }
            ]
          }
        ]
      },
      {
        path: '*',
        element: <NotFoundPage />
      }
    ]
  }
]);
