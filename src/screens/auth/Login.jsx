import React, { useState, useEffect } from "react";
import Cookies from "universal-cookie";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginWithEmail } from "../../store/action/AdminAction";
import { validateEmailHelper } from "../../helper/Emails";
import { MdKeyboardArrowRight, MdVisibility, MdVisibilityOff, MdEmail, MdLock, MdErrorOutline } from "react-icons/md";
import loginImg from "../../assets/images/loginImg.jpg";
import TypewriterComponent from "./TypewriterComponent";
import styles from "../../css/Login.module.css";

const cookies = new Cookies();

const Login = () => {
  // State variables for login form, errors, password visibility, and remember me checkbox
  const [loginForm, setLoginForm] = useState({
    email: localStorage.getItem("rememberemail") || "",
    passwordHash: localStorage.getItem("rememberpassword") || "",
  });
  const [emailError, setEmailError] = useState(null);
  const [passwordError, setPasswordError] = useState(null);
  const [generalError, setGeneralError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isRememberMe, setIsRememberMe] = useState(false);

  const dispatch = useDispatch();
  const { loading, error, adminInfo } = useSelector((state) => state.adminLoginReducer);
  const navigate = useNavigate();

  // Preload images for better performance
  useEffect(() => {
    const preloadImage = (src) => {
      const img = new Image();
      img.src = src;
    };
    preloadImage(loginImg);
  }, []);

  // Note: Removed global Enter key handler - form submission handles this natively

  // Redirect based on user type after successful login
  useEffect(() => {
    if (cookies.get("ddAdminToken") && adminInfo?.data?.userType) {
      const userType = adminInfo.data.userType;
      const userRoutes = {
        "Super-Admin": "/adminDashboard",
        "Service-Engineer":"/service_eng_user_module",
        Production: "/productionModel",
        Support: "/Support_eng_dashboard",
        Nurse: "/nurse_module",
        Assistant: "/assiatant_dashboard",
        "Marketing-Admin":"/adminDashboard",
        //  "/marketing_head_screen",
        // User: "/service_eng",
        Accounts: "/accountDasboard",
        Dispatch: "/dispatchDashboardModule",
      };
      navigate(userRoutes[userType] || "/hospitalAdminScreen");
    }
  }, [navigate, adminInfo]);

  // Set password error if any during login
  useEffect(() => {
    if (error) {
      const message = String(error);
      const lower = message.toLowerCase();
      if (lower.includes("email")) {
        setEmailError(message);
        setGeneralError(null);
      } else if (lower.includes("password")) {
        setPasswordError(message);
        setGeneralError(null);
      } else {
        setGeneralError(message);
      }
    }
  }, [error]);

  // Validate email function
  const validateEmail = (email) => {
    const isEmailValid = validateEmailHelper(email);
    if (isEmailValid.isSuccess) {
      setEmailError(null);
    } else {
      setEmailError(isEmailValid.message);
    }
    return isEmailValid.isSuccess;
  };

  // Validate password function
  const validatePassword = (passwordHash) => {
    if (!passwordHash) {
      setPasswordError("Please enter your password.");
      return false;
    }
    setPasswordError(null);
    return true;
  };

  // Handle email input change
  const handleEmailChange = (e) => {
    const email = e.target.value;
    setLoginForm({ ...loginForm, email });
    // Clear email error when user starts typing
    if (emailError) setEmailError(null);
    if (generalError) setGeneralError(null);
  };

  // Handle password input change
  const handlePasswordChange = (e) => {
    const passwordHash = e.target.value;
    setLoginForm({ ...loginForm, passwordHash });
    // Clear password error when user starts typing
    if (passwordError) setPasswordError(null);
    if (generalError) setGeneralError(null);
  };

  // Handle form submission
  const handleSubmit = () => {
    // Clear previous errors
    setEmailError(null);
    setPasswordError(null);
    setGeneralError(null);

    const emailValid = validateEmail(loginForm.email);
    const passwordValid = validatePassword(loginForm.passwordHash);

    if (emailValid && passwordValid) {
      // Handle remember me functionality before login
      if (isRememberMe) {
        localStorage.setItem("rememberemail", loginForm.email.toLowerCase());
        localStorage.setItem("rememberpassword", loginForm.passwordHash);
        localStorage.setItem("rememberMe", isRememberMe);
      } else {
        localStorage.removeItem("rememberemail");
        localStorage.removeItem("rememberpassword");
        localStorage.removeItem("rememberMe");
      }
      
      // Call login action with all required parameters
      const ddAdminToken = localStorage.getItem("ddAdminToken") || null;
      dispatch(loginWithEmail(loginForm.email, loginForm.passwordHash, isRememberMe, ddAdminToken));
    }
  };
  return (
    <div className={styles.loginContainer}>
      {/* Background overlay with gradient */}
      <div className={styles.backgroundOverlay}></div>
      
      {/* Left side: Clean background image */}
      <div className={styles.heroSection}>
        <img 
          src={loginImg} 
          alt="Building Background" 
          className={styles.heroImage}
          loading="eager"
        />
      </div>

      {/* Right side: Login form */}
      <div className={styles.formSection}>
        <div className={styles.formContainer}>
          {/* Header */}
          <div className={styles.formHeader}>
            <h2 className={styles.formTitle}>Welcome Back</h2>
            <TypewriterComponent/>
          </div>

          <form className={styles.form} onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} noValidate>
            {generalError && (
              <div className={styles.formAlert} role="alert">
                <MdErrorOutline className={styles.formAlertIcon} aria-hidden />
                <span>{generalError}</span>
              </div>
            )}

            <div className={styles.inputGroup}>
              <label className={styles.inputLabel} htmlFor="login-email">Email</label>
              <div className={styles.inputWrapper}>
                <MdEmail className={styles.inputIcon} aria-hidden />
                <input
                  id="login-email"
                  type="email"
                  placeholder="name@company.com"
                  className={`${styles.input} ${emailError ? styles.inputError : ""}`}
                  onChange={handleEmailChange}
                  value={loginForm.email}
                  autoComplete="email"
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? "login-email-error" : undefined}
                />
              </div>
              {emailError && (
                <span id="login-email-error" className={styles.errorMessage} role="alert">
                  <MdErrorOutline aria-hidden />
                  {emailError}
                </span>
              )}
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.inputLabel} htmlFor="login-password">Password</label>
              <div className={styles.inputWrapper}>
                <MdLock className={styles.inputIcon} aria-hidden />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className={`${styles.input} ${passwordError ? styles.inputError : ""}`}
                  onChange={handlePasswordChange}
                  value={loginForm.passwordHash}
                  autoComplete="current-password"
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? "login-password-error" : undefined}
                />
                <button
                  type="button"
                  className={styles.passwordToggle}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <MdVisibilityOff /> : <MdVisibility />}
                </button>
              </div>
              {passwordError && (
                <span id="login-password-error" className={styles.errorMessage} role="alert">
                  <MdErrorOutline aria-hidden />
                  {passwordError}
                </span>
              )}
            </div>

            {/* Remember me checkbox */}
            <div className={styles.checkboxGroup}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={isRememberMe}
                  onChange={(e) => setIsRememberMe(e.target.checked)}
                  className={styles.checkbox}
                />
                <span className={styles.checkboxText}>Remember me</span>
              </label>
            </div>

            {/* Login button */}
            <button
              type="submit"
              className={`${styles.loginButton} ${loading ? styles.loginButtonLoading : ''}`}
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <span className={styles.buttonSpinner} aria-hidden />
                  Signing in…
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Footer links */}
          <div className={styles.formFooter}>
            <Link to="/forgetPassword" className={styles.footerLink}>
              <MdKeyboardArrowRight className={styles.footerLinkIcon} />
              Forgot your password?
            </Link>
            <Link to="/register" className={styles.footerLink}>
              <MdKeyboardArrowRight className={styles.footerLinkIcon} />
              Create an AgVa account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
