import { Navigate } from "react-router-dom";

// تم دمج "المصحف الإلكتروني" في صفحة المصحف الشريف (/quran)
const QuranEdition = () => <Navigate to="/quran" replace />;

export default QuranEdition;
