import { createBrowserRouter } from "react-router-dom";
import { RequireAuth } from "./guards/RequireAuth";

import PublicLayout from "./layouts/PublicLayout";
import JobseekerLayout from "./layouts/JobseekerLayout";
import CompanyLayout from "./layouts/CompanyLayout";

import Home from "../pages/public/Home";
import Login from "../pages/public/Login";
import Register from "../pages/public/Register";

import Jobs from "../pages/jobseeker/Jobs";
import JobDetail from "../pages/jobseeker/JobDetail";
import MyHub from "../pages/jobseeker/MyHub";
import JSProfile from "../pages/jobseeker/Profile";

import DashboardJobs from "../pages/company/DashboardJobs";
import JobEdit from "../pages/company/JobEdit";
import OfferEdit from "@/pages/company/OfferEdit";
import JobCreate from "../pages/company/JobCreate";
import ApplicationsOffers from "../pages/company/ApplicationsOffers";
import OfferCreateForm from "../pages/company/OfferCreateForm";
import OfferSelectJobseeker from "@/pages/company/OfferSelectJobseeker";
import CProfile from "../pages/company/Profile";
import JobApplications from "../pages/company/JobApplications";

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
    ],
  },

  {
    element: <RequireAuth role="JobSeeker" />,
    children: [
      {
        path: "/app",
        element: <JobseekerLayout />,
        children: [
          { index: true, element: <Jobs /> },
          { path: "jobs", element: <Jobs /> },
          { path: "jobs/:id", element: <JobDetail /> },
          { path: "my", element: <MyHub /> },
          { path: "profile", element: <JSProfile /> }
        ],
      },
    ],
  },

  {
    element: <RequireAuth role="Company" />,
    children: [
      {
        path: "/c",
        element: <CompanyLayout />,
        children: [
          { index: true, element: <DashboardJobs /> },
          { path: "jobs", element: <DashboardJobs /> },
          { path: "jobs/:jobId", element: <JobEdit /> },
          { path: "offers/:id", element: <OfferEdit /> },
          { path: "jobs/:jobId/applications", element: <JobApplications /> },
          { path: "jobs/new", element: <JobCreate /> },
          { path: "offers/select", element: <OfferSelectJobseeker /> },
          { path: "offers/create/:jobseekerId", element: <OfferCreateForm /> },
          { path: "applications-offers", element: <ApplicationsOffers /> },
          { path: "profile", element: <CProfile /> },
        ],
      },
    ],
  },
]);
