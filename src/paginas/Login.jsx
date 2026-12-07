
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
} from "firebase/auth";

import { auth } from "../firebase/Firebaseconfig.js";
import styles from "./AuthPages.module.css";
import { ASSETS } from "../supabase/assets.js";

function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [aEntrar, setAEntrar] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const navigate = useNavigate();

  // Login por email e palavra-passe
  const handleLogin = async (e) => {
    e.preventDefault();

    setErro("");
    setAEntrar(true);

    try {
      await signInWithEmailAndPassword(auth, email, senha);

      navigate("/cms");
    } catch (error) {
      console.error("Erro no login:", error);
      setErro("Credenciais inválidas ou erro de conexão.");
    } finally {
      setAEntrar(false);
    }
  };

  // Login através do Google
  const handleGoogle = async () => {
    setErro("");
    setAEntrar(true);

    try {
      await signInWithPopup(auth, new GoogleAuthProvider());

      navigate("/cms");
    } catch (error) {
      console.error("Erro na autenticação Google:", error);
      setErro("Não foi possível autenticar através do Google.");
    } finally {
      setAEntrar(false);
    }
  };

  return (
      <main className={styles.authPage}>
        {/* PAINEL VISUAL */}

        <section className={styles.authVisual}>
          <Link to="/" className={styles.authBrand}>
            PORTFÓLIO<span>.</span>
          </Link>

          <div className={styles.authVisualContent}>
            <p className={styles.authVisualEyebrow}>
            Área de gestão de Portefólio
            </p>

            <h1 className={styles.authVisualTitle}>
              O teu percurso,
              <br />
              sempre em <span>evolução.</span>
            </h1>



            <span className={styles.authVisualMark} aria-hidden="true">
            ✳
          </span>
          </div>

          <div className={styles.authVisualFooter}>
            <span>Career Hub</span>
            <span>Gestão pessoal & profissional</span>
          </div>
        </section>

        {/* FORMULÁRIO */}

        <section className={styles.authPanel}>
          <div className={styles.authFormContainer}>
            <Link to="/" className={styles.authBackLink}>
              <span aria-hidden="true">←</span>
              Voltar à Homepage
            </Link>

            <p className={styles.authEyebrow}>Bem-vindo de volta</p>

            <h2 className={styles.authTitle}>Entrar na tua conta.</h2>



            {erro && (
                <div className={styles.authError} role="alert">
                  {erro}
                </div>
            )}

            <form className={styles.authForm} onSubmit={handleLogin}>
              <div className={styles.authField}>
                <label className={styles.authLabel} htmlFor="login-email">
                  Endereço de email
                </label>

                <input
                    id="login-email"
                    type="email"
                    placeholder="exemplo@email.com"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={styles.authInput}
                />
              </div>

              <div className={styles.authField}>
                <label className={styles.authLabel} htmlFor="login-password">
                  Palavra-passe
                </label>

                <div className={styles.authInputWrapper}>
                  <input
                      id="login-password"
                      type={mostrarSenha ? "text" : "password"}
                      placeholder="Introduz a tua palavra-passe"
                      required
                      autoComplete="current-password"
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      className={`${styles.authInput} ${styles.authInputPassword}`}
                  />

                  <button
                      type="button"
                      className={styles.authPasswordToggle}
                      onClick={() => setMostrarSenha(!mostrarSenha)}
                      aria-label={
                        mostrarSenha
                            ? "Ocultar palavra-passe"
                            : "Mostrar palavra-passe"
                      }
                  >
                    {mostrarSenha ? "Ocultar" : "Mostrar"}
                  </button>
                </div>
              </div>

              <button
                  type="submit"
                  disabled={aEntrar}
                  className={styles.authSubmit}
              >
                <span>{aEntrar ? "A autenticar..." : "Entrar na conta"}</span>
                <span className={styles.authSubmitArrow} aria-hidden="true">
                ↗
              </span>
              </button>
            </form>

            <div className={styles.authSeparator}>ou continua com</div>

            <button
                type="button"
                onClick={handleGoogle}
                disabled={aEntrar}
                className={styles.authGoogle}
            >
              <img src={ASSETS.google} alt="" />
              <span>Entrar com Google</span>
            </button>


            <p className={styles.authSwitch}>
              Ainda não tens conta?
              <Link to="/registo">Criar conta</Link>
            </p>
          </div>
        </section>
      </main>
  );
}

export default Login;
