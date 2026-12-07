import { Navigate } from "react-router-dom";

// Ruta unificada hacia /carrito, donde se cotiza el envío y se valida el pago en servidor
const StripeCheckoutPage = () => <Navigate to="/carrito" replace />;

export default StripeCheckoutPage;
