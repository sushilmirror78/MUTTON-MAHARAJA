import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import CheckoutPage from './CheckoutPage.jsx';
import './index.css';
const Page=window.location.pathname==='/checkout.html'?CheckoutPage:App;
createRoot(document.getElementById('root')).render(<Page />);
