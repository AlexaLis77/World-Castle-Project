import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'

import IndexView from './views/index-view'
import RegistrationView from './views/registration-view'
import MainLayout from './layouts/main-layout'
import Root from './layouts/root-layout'
import LoginView from './views/login-view'
import LocationsView from './views/locations-view'
import IndividualLocationView from './views/individual-location-view'
import ProfileLayout from './layouts/profile-layout'
import SentRequestsView from './views/sent-requests-view'
import AcceptedRequestsView from './views/accepted_requests-view'
import AvailableRequestsView from './views/available-requests-view'
import TravelTourView from './views/travel-tour-view'
import TourOperatorsView from './views/tour_operators_view'
import CreatedLocationsView from './views/created_locations_view'
import AboutView from './views/about_view'
import ChatView from './views/chat_view'
import ToursView from './views/tours-view'


const router = createBrowserRouter([{
  path: "/",
  element: <Root />,
  //   errorElement: <ErrorView />, // Ссылка на страницу, появляющуюся в случае ошибки
  children: [
    {
      element: <MainLayout />,
      children: [
        { index: true, element: <IndexView /> },
        { path: "/locations", element: <LocationsView /> },
        { path: "/locations/:locationID", element: <IndividualLocationView /> },
        { path: "/tour-operators", element: <TourOperatorsView /> },
        { path: "/tours", element: <ToursView />},
        {
          path: "/users/:userID", element: <ProfileLayout />,
          children: [
            { path: "main-profile", element: <TravelTourView /> },
            { path: "sent-requests", element: <SentRequestsView /> },
            { path: "accepted-requests", element: <AcceptedRequestsView /> },
            { path: "available-requests", element: <AvailableRequestsView /> },
            { path: "location-creation", element: <CreatedLocationsView /> },
            { path: "about", element: <AboutView /> },
            { path: "chats", element: <ChatView /> }
          ]
        }
      ]
    },

    { path: "/registration", element: <RegistrationView /> },
    { path: "/login", element: <LoginView /> },
  ],
}])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
