
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider,
} from "firebase/auth";

import { auth } from "../firebase/Firebaseconfig.js";
import styles from "./AuthPages.module.css";

function Registo() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [aRegistar, setARegistar] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const navigate = useNavigate();

  // Registo com email e palavra-passe
  const handleRegisto = async (e) => {
    e.preventDefault();

    setErro("");
    setARegistar(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          senha
      );

      await updateProfile(userCredential.user, {
        displayName: nome.trim(),
      });

      console.log("Conta criada com sucesso!");

      // O perfil profissional será preenchido posteriormente no CMS.
      await auth.signOut();

      navigate("/login");
    } catch (error) {
      console.error("Erro no registo:", error);

      if (error.code === "auth/email-already-in-use") {
        setErro("Este endereço de email já está registado.");
      } else if (error.code === "auth/weak-password") {
        setErro("A palavra-passe deve ter pelo menos 6 caracteres.");
      } else if (error.code === "auth/invalid-email") {
        setErro("O endereço de email não é válido.");
      } else {
        setErro("Não foi possível criar a conta. Tenta novamente.");
      }
    } finally {
      setARegistar(false);
    }
  };

  // Registo/autenticação com Google
  const handleGoogle = async () => {
    setErro("");
    setARegistar(true);

    try {
      const provider = new GoogleAuthProvider();

      await signInWithPopup(auth, provider);

      navigate("/");
    } catch (error) {
      console.error("Erro na autenticação Google:", error);

      setErro("Não foi possível autenticar através do Google.");
    } finally {
      setARegistar(false);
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
              Um novo começo / Área reservada
            </p>

            <h1 className={styles.authVisualTitle}>
              Organiza ideias.
              <br />
              Constrói o teu <span>futuro.</span>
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

            <p className={styles.authEyebrow}>Começa por aqui</p>

            <h2 className={styles.authTitle}>Criar conta.</h2>

            <p className={styles.authDescription}>
              Preenche os teus dados para criares o teu acesso à área pessoal.
            </p>

            {erro && (
                <div className={styles.authError} role="alert">
                  {erro}
                </div>
            )}

            <form className={styles.authForm} onSubmit={handleRegisto}>
              <div className={styles.authField}>
                <label className={styles.authLabel} htmlFor="register-name">
                  Nome completo
                </label>

                <input
                    id="register-name"
                    type="text"
                    placeholder="O teu nome"
                    required
                    autoComplete="name"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className={styles.authInput}
                />
              </div>

              <div className={styles.authField}>
                <label className={styles.authLabel} htmlFor="register-email">
                  Endereço de email
                </label>

                <input
                    id="register-email"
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
                <label className={styles.authLabel} htmlFor="register-password">
                  Palavra-passe
                </label>

                <div className={styles.authInputWrapper}>
                  <input
                      id="register-password"
                      type={mostrarSenha ? "text" : "password"}
                      placeholder="Mínimo de 6 caracteres"
                      required
                      minLength={6}
                      autoComplete="new-password"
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
                  disabled={aRegistar}
                  className={styles.authSubmit}
              >
                <span>{aRegistar ? "A criar conta..." : "Criar conta"}</span>
                <span className={styles.authSubmitArrow} aria-hidden="true">
                ↗
              </span>
              </button>
            </form>

            <div className={styles.authSeparator}>ou continua com</div>

            <button
                type="button"
                onClick={handleGoogle}
                disabled={aRegistar}
                className={styles.authGoogle}
            >
              <img src="/imagens/google_icon-PNG.png" alt="" />
              Registar com Google
            </button>

            <p className={styles.authSwitch}>
              Já tens conta?
              <Link to="/login">Entrar</Link>
            </p>
          </div>
        </section>
      </main>
  );
}

export default Registo;
