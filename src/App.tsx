import { UserProfilePage } from "./pages/UserProfilePage";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { ProtectRoute } from "./components/ProtectedRoute";
import { HospitalProfilePage } from "./pages/HospitalProfilePage";
import { RegisterPage } from "./pages/SignInPage";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AgreementsPage } from "./pages/AgreementsPage";
import { FavoritesPage } from "./pages/FavoritePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { VerifyCodePage } from "./pages/PasswordRecovery/VerifyCodePage";
import { ForgotPassword } from "./pages/PasswordRecovery/ForgotPassword";
import { VerifyResetCodePage } from "./pages/PasswordRecovery/VerifyResetCodePage";
import { ResetPassword } from "./pages/PasswordRecovery/ResetPasswordPage";
import { AuthProvider } from "./contexts/AuthContext";
function App() {
  return (
    <>
      <BrowserRouter>
        <AuthProvider>
        <Routes>
          <Route path="/Signup" element={<RegisterPage />} />

          <Route path="/" element={<LoginPage />} />
          <Route path="*" element={<NotFoundPage />} />
          <Route path="/VerifyAccount" element={<VerifyCodePage/>} />

          {/* Recuperação de senha (3 etapas) */}
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/forgot-password/code" element={<VerifyResetCodePage />} />
          <Route path="/forgot-password/reset" element={<ResetPassword />} />
          <Route element={<ProtectRoute />}>
            <Route path="/home" element={<HomePage />} />
            <Route path="/profile" element={<UserProfilePage />} />
            <Route path="/hospital/:id" element={<HospitalProfilePage />} />
            <Route path="/convenio/:name" element={<AgreementsPage />} />
            <Route path="/favorites" element={<FavoritesPage/>}/>
          </Route>
        </Routes>
        </AuthProvider>
      </BrowserRouter>
    </>
  );
}

export default App;
