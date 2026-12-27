import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { Provider } from 'react-redux'
import store from './store/store.js'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import Home from './pages/Home.jsx'
import AuthLayout from "./components/AuthLayout"
import Account from "./pages/Account"


import AddPost from "./pages/AddPost";
import EditPost from "./pages/EditPost";

import Post from "./pages/Post";

import AllPosts from "./pages/AllPosts";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {element: <AuthLayout authentication={false}/>, children: [
        {path: 'login', element: <Account key="login"/>},
        {path: 'signup', element: <Account key="signup"/>}
      ]},
      {element: <AuthLayout/>, children: [
        {index: true, element: <Home/>},
        {path: 'all-posts', element: <AllPosts/>},
        {path: 'add-post', element: <AddPost/>},
        {path: 'edit-post/:slug', element: <EditPost/>},
        {path: 'post/:slug', element: <Post/>}
      ]}
    ]
  }
])

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
    <RouterProvider router={router}/>
    </Provider>
  </React.StrictMode>,
)
