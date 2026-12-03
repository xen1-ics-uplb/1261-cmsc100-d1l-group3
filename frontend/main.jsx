import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import "./index.css";
import App from './App.jsx'
import "./components/common/common.css";
import "./components/layouts/layouts.css";
import "./pages/customer/customer.css";
import "./pages/merchant/merchant.css";
import "./final-design.css";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
