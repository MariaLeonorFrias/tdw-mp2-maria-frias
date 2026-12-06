
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase/Firebaseconfig";
import { supabase } from "../../supabase/supabaseService";

import {
  uploadFile,
  deleteFile,
  getPublicUrl,
  STORAGE_BUCKETS,
} from "../../supabase/storageService";

import styles from "./../cms_css/ProjetosCMS.module.css";

const emptyForm = {
  hero_title: "",
  hero_subtitle: "",
  introduction: "",
  hero_image: "",
  about_image: "",
};

const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];

function HomepageCMS() {
  const [formData, setFormData] = useState(emptyForm);

  const [firebaseUid, setFirebaseUid] = useState(null);
  const [homepageId, setHomepageId] = useState(null);
  const [status, setStatus] = useState("RASCUNHO");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Gestão da imagem principal (header)
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);

  // Gestão da imagem Sobre mim
  const [aboutImageFile, setAboutImageFile] = useState(null);
  const [aboutImagePreview, setAboutImagePreview] = useState(null);
  const [removeAboutImage, setRemoveAboutImage] = useState(false);

  // Obter URL de uma imagem
  function getImageUrl(imagePath) {
    if (!imagePath) return null;

    // Compatibilidade com URLs antigos
    if (
        imagePath.startsWith("http://") ||
        imagePath.startsWith("https://")
    ) {
      return imagePath;
    }

    return getPublicUrl(STORAGE_BUCKETS.HOMEPAGE, imagePath);
  }

  // Verificar se é um caminho do Supabase Storage
  function isStoragePath(path) {
    if (!path) return false;

    return (
        !path.startsWith("http://") &&
        !path.startsWith("https://")
    );
  }

  // Verificar autenticação e carregar Homepage
  useEffect(() => {
    let isMounted = true;

    async function loadHomepage(uid) {
      try {
        const { data, error } = await supabase
            .from("homepage")
            .select(
                "id, hero_title, hero_subtitle, introduction, hero_image, about_image, status"
            )
            .eq("firebase_uid", uid)
            .maybeSingle();

        if (error) throw error;

        if (!isMounted) return;

        if (data) {
          setHomepageId(data.id);
          setStatus(data.status || "RASCUNHO");

          setFormData({
            hero_title: data.hero_title || "",
            hero_subtitle: data.hero_subtitle || "",
            introduction: data.introduction || "",
            hero_image: data.hero_image || "",
            about_image: data.about_image || "",
          });

          // Imagem principal
          setImagePreview(getImageUrl(data.hero_image));

          // Imagem Sobre mim
          setAboutImagePreview(getImageUrl(data.about_image));
        } else {
          setHomepageId(null);
          setStatus("RASCUNHO");
          setFormData(emptyForm);

          setImagePreview(null);
          setAboutImagePreview(null);
        }

        setImageFile(null);
        setRemoveImage(false);

        setAboutImageFile(null);
        setRemoveAboutImage(false);
      } catch (error) {
        console.error("Erro ao carregar Homepage:", error);

        if (isMounted) {
          setErrorMessage(
              "Não foi possível carregar os conteúdos da Homepage."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!isMounted) return;

      setLoading(true);
      setErrorMessage("");
      setSuccessMessage("");

      if (!user) {
        setFirebaseUid(null);
        setHomepageId(null);
        setFormData(emptyForm);

        setImageFile(null);
        setImagePreview(null);
        setRemoveImage(false);

        setAboutImageFile(null);
        setAboutImagePreview(null);
        setRemoveAboutImage(false);

        setErrorMessage("Inicia sessão para gerir a Homepage.");
        setLoading(false);
        return;
      }

      setFirebaseUid(user.uid);

      await loadHomepage(user.uid);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  // Atualizar campos de texto
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  }

  // Validar imagem selecionada
  function validateImage(file) {
    if (!allowedImageTypes.includes(file.type)) {
      setErrorMessage(
          "Formato não permitido. Utiliza JPG, PNG ou WEBP."
      );
      return false;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("A imagem não pode exceder 5 MB.");
      return false;
    }

    return true;
  }

  // Selecionar imagem principal
  function handleImageChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;
    if (!validateImage(file)) return;

    if (imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setRemoveImage(false);

    setErrorMessage("");
    setSuccessMessage("");
  }

  // Remover imagem principal
  function handleRemoveImage() {
    if (imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(null);
    setImagePreview(null);
    setRemoveImage(true);

    setErrorMessage("");
    setSuccessMessage("");
  }

  // Selecionar imagem Sobre mim
  function handleAboutImageChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;
    if (!validateImage(file)) return;

    if (aboutImagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(aboutImagePreview);
    }

    setAboutImageFile(file);
    setAboutImagePreview(URL.createObjectURL(file));
    setRemoveAboutImage(false);

    setErrorMessage("");
    setSuccessMessage("");
  }

  // Remover imagem Sobre mim
  function handleRemoveAboutImage() {
    if (aboutImagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(aboutImagePreview);
    }

    setAboutImageFile(null);
    setAboutImagePreview(null);
    setRemoveAboutImage(true);

    setErrorMessage("");
    setSuccessMessage("");
  }

  // Guardar conteúdos da Homepage
  async function handleSubmit(event) {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    // Identificar a ação escolhida
    const submitAction = event.nativeEvent?.submitter?.value || "save";

    const targetStatus =
        submitAction === "publish"
            ? "PUBLICADO"
            : submitAction === "draft"
                ? "RASCUNHO"
                : status;

    const user = auth.currentUser;

    if (!user || user.uid !== firebaseUid) {
      setErrorMessage(
          "Inicia sessão para guardar as alterações."
      );
      return;
    }

    setSaving(true);

    let uploadedImagePath = null;
    let uploadedAboutImagePath = null;

    const previousImagePath = formData.hero_image;
    const previousAboutImagePath = formData.about_image;

    try {
      // --------------------------------
      // 1. Gerir imagem principal
      // --------------------------------

      let heroImagePath = previousImagePath;

      if (imageFile) {
        uploadedImagePath = await uploadFile({
          bucket: STORAGE_BUCKETS.HOMEPAGE,
          file: imageFile,
          firebaseUid: user.uid,
          folder: "hero",
          allowedTypes: allowedImageTypes,
          maxSizeMB: 5,
        });

        heroImagePath = uploadedImagePath;
      }

      if (removeImage) {
        heroImagePath = null;
      }

      // --------------------------------
      // 2. Gerir imagem Sobre mim
      // --------------------------------

      let aboutImagePath = previousAboutImagePath;

      if (aboutImageFile) {
        uploadedAboutImagePath = await uploadFile({
          bucket: STORAGE_BUCKETS.HOMEPAGE,
          file: aboutImageFile,
          firebaseUid: user.uid,
          folder: "about",
          allowedTypes: allowedImageTypes,
          maxSizeMB: 5,
        });

        aboutImagePath = uploadedAboutImagePath;
      }

      if (removeAboutImage) {
        aboutImagePath = null;
      }

      // --------------------------------
      // 3. Preparar dados para Supabase
      // --------------------------------

      const homepageData = {
        hero_title: formData.hero_title,
        hero_subtitle: formData.hero_subtitle,
        introduction: formData.introduction,
        hero_image: heroImagePath,
        about_image: aboutImagePath,
        firebase_uid: user.uid,
        status: targetStatus,
        updated_at: new Date().toISOString(),
      };

      let result;

      if (homepageId) {
        result = await supabase
            .from("homepage")
            .update(homepageData)
            .eq("id", homepageId)
            .eq("firebase_uid", user.uid)
            .select("id, status")
            .single();
      } else {
        result = await supabase
            .from("homepage")
            .insert(homepageData)
            .select("id, status")
            .single();
      }

      if (result.error) {
        throw result.error;
      }

      // --------------------------------
      // 4. Eliminar imagens anteriores
      // --------------------------------

      const imageWasChanged =
          previousImagePath && (imageFile || removeImage);

      if (
          imageWasChanged &&
          isStoragePath(previousImagePath)
      ) {
        try {
          await deleteFile(
              STORAGE_BUCKETS.HOMEPAGE,
              previousImagePath
          );
        } catch (deleteError) {
          console.error(
              "Não foi possível eliminar a imagem principal anterior:",
              deleteError
          );
        }
      }

      const aboutImageWasChanged =
          previousAboutImagePath &&
          (aboutImageFile || removeAboutImage);

      if (
          aboutImageWasChanged &&
          isStoragePath(previousAboutImagePath)
      ) {
        try {
          await deleteFile(
              STORAGE_BUCKETS.HOMEPAGE,
              previousAboutImagePath
          );
        } catch (deleteError) {
          console.error(
              "Não foi possível eliminar a imagem Sobre mim anterior:",
              deleteError
          );
        }
      }

      // --------------------------------
      // 5. Atualizar estado após guardar
      // --------------------------------

      setHomepageId(result.data.id);
      setStatus(result.data.status || "RASCUNHO");

      setFormData((current) => ({
        ...current,
        hero_image: heroImagePath || "",
        about_image: aboutImagePath || "",
      }));

      setImagePreview(
          heroImagePath ? getImageUrl(heroImagePath) : null
      );

      setAboutImagePreview(
          aboutImagePath ? getImageUrl(aboutImagePath) : null
      );

      setImageFile(null);
      setRemoveImage(false);

      setAboutImageFile(null);
      setRemoveAboutImage(false);

      setSuccessMessage(
          targetStatus === "PUBLICADO"
              ? "Homepage publicada com sucesso."
              : targetStatus === "RASCUNHO"
                  ? "Homepage guardada como rascunho."
                  : "Alterações guardadas com sucesso."
      );
    } catch (error) {
      console.error("Erro ao guardar Homepage:", error);

      // Limpar uploads se a gravação falhar
      if (uploadedImagePath) {
        try {
          await deleteFile(
              STORAGE_BUCKETS.HOMEPAGE,
              uploadedImagePath
          );
        } catch (deleteError) {
          console.error(
              "Não foi possível eliminar a imagem principal enviada:",
              deleteError
          );
        }
      }

      if (uploadedAboutImagePath) {
        try {
          await deleteFile(
              STORAGE_BUCKETS.HOMEPAGE,
              uploadedAboutImagePath
          );
        } catch (deleteError) {
          console.error(
              "Não foi possível eliminar a imagem Sobre mim enviada:",
              deleteError
          );
        }
      }

      setErrorMessage(
          error.message ||
          "Não foi possível guardar os conteúdos. Verifica os dados e tenta novamente."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
      <section className={`${styles.page} ${styles.homepagePage}`}>
        {/* Cabeçalho */}
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Homepage</h1>
            <p className={styles.description}>Gestão de página</p>
          </div>

          {!loading && (
              <span className={styles.status}>
            <span
                className={`${styles.statusDot} ${
                    status !== "PUBLICADO" ? styles.draftDot : ""
                }`}
                aria-hidden="true"
            />
                {status}
          </span>
          )}
        </header>

        {/* Carregamento */}
        {loading ? (
            <p className={styles.loading} role="status">
              A carregar os conteúdos da Homepage...
            </p>
        ) : (
            <form onSubmit={handleSubmit} className={styles.homepageForm}>
              {/* 01 — Apresentação */}
              <section className={styles.editorSection}>
                <div className={styles.editorSectionHeader}>
                  <div>
                    <p className={styles.eyebrow}>01 — Apresentação</p>
                    <h2 className={styles.editorSectionTitle}>
                      Conteúdo principal
                    </h2>
                    <p className={styles.editorSectionDescription}>
                      Conteúdos que aparecem na primeira secção da Homepage.
                    </p>
                  </div>
                </div>

                <div className={styles.fieldGrid}>
                  <div className={`${styles.field} ${styles.fieldWide}`}>
                    <label htmlFor="hero_title">Título principal</label>

                    <input
                        id="hero_title"
                        name="hero_title"
                        type="text"
                        value={formData.hero_title}
                        onChange={handleChange}
                        className={styles.input}
                        placeholder="Ex.: O meu Portefólio"
                    />
                  </div>

                  <div className={`${styles.field} ${styles.fieldWide}`}>
                    <label htmlFor="hero_subtitle">Subtítulo</label>

                    <input
                        id="hero_subtitle"
                        name="hero_subtitle"
                        type="text"
                        value={formData.hero_subtitle}
                        onChange={handleChange}
                        className={styles.input}
                        placeholder="Ex.: Olá, eu sou..."
                    />
                  </div>

                  <div className={`${styles.field} ${styles.fieldWide}`}>
                    <label htmlFor="introduction">
                      Texto introdutório
                    </label>

                    <textarea
                        id="introduction"
                        name="introduction"
                        rows={4}
                        value={formData.introduction}
                        onChange={handleChange}
                        className={styles.input}
                        placeholder="Escreve uma breve apresentação..."
                    />
                  </div>
                </div>
              </section>

              {/* 02 — Imagem principal */}
              <section className={styles.editorSection}>
                <div className={styles.editorSectionHeader}>
                  <div>
                    <p className={styles.eyebrow}>02 — Visual</p>
                    <h2 className={styles.editorSectionTitle}>
                      Imagem principal
                    </h2>
                    <p className={styles.editorSectionDescription}>
                      Escolhe a imagem apresentada na primeira secção da Homepage.
                    </p>
                  </div>
                </div>

                {imagePreview ? (
                    <div>
                      <div className={styles.coverPreview}>
                        <img
                            src={imagePreview}
                            alt="Pré-visualização da imagem principal"
                            style={{ objectFit: "contain" }}
                        />
                      </div>

                      <div className={styles.actions}>
                        <label
                            htmlFor="hero-image-upload"
                            className={styles.secondaryButton}
                            style={{ cursor: "pointer" }}
                        >
                          Substituir imagem
                        </label>

                        <button
                            type="button"
                            onClick={handleRemoveImage}
                            className={styles.secondaryButton}
                        >
                          Remover imagem
                        </button>
                      </div>
                    </div>
                ) : (
                    <label
                        htmlFor="hero-image-upload"
                        className={`${styles.addSectionButton} ${styles.imageDropzone}`}
                    >
                      <strong>Selecionar imagem</strong>
                      <span className={styles.helpText}>
                  JPG, PNG ou WEBP · Máximo 5 MB
                </span>
                    </label>
                )}

                <input
                    id="hero-image-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className={styles.visuallyHidden}
                />

                <p className={styles.helpText}>
                  A imagem é opcional. Podes substituí-la ou removê-la quando quiseres.
                </p>
              </section>

              {/* 03 — Imagem Sobre mim */}
              <section className={styles.editorSection}>
                <div className={styles.editorSectionHeader}>
                  <div>
                    <p className={styles.eyebrow}>03 — Sobre mim</p>
                    <h2 className={styles.editorSectionTitle}>
                      Imagem de apresentação
                    </h2>
                    <p className={styles.editorSectionDescription}>
                      Escolhe a fotografia apresentada na secção Sobre mim da Homepage.
                    </p>
                  </div>
                </div>

                {aboutImagePreview ? (
                    <div>
                      <div className={styles.coverPreview}>
                        <img
                            src={aboutImagePreview}
                            alt="Pré-visualização da imagem Sobre mim"
                            style={{ objectFit: "contain" }}
                        />
                      </div>

                      <div className={styles.actions}>
                        <label
                            htmlFor="about-image-upload"
                            className={styles.secondaryButton}
                            style={{ cursor: "pointer" }}
                        >
                          Substituir imagem
                        </label>

                        <button
                            type="button"
                            onClick={handleRemoveAboutImage}
                            className={styles.secondaryButton}
                        >
                          Remover imagem
                        </button>
                      </div>
                    </div>
                ) : (
                    <label
                        htmlFor="about-image-upload"
                        className={`${styles.addSectionButton} ${styles.imageDropzone}`}
                    >
                      <strong>Selecionar imagem</strong>
                      <span className={styles.helpText}>
                  JPG, PNG ou WEBP · Máximo 5 MB
                </span>
                    </label>
                )}

                <input
                    id="about-image-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAboutImageChange}
                    className={styles.visuallyHidden}
                />

                <p className={styles.helpText}>
                  Esta imagem é independente da imagem principal do header.
                </p>
              </section>

              {/* Mensagens */}
              {errorMessage && (
                  <p
                      className={`${styles.message} ${styles.errorMessage}`}
                      role="alert"
                  >
                    {errorMessage}
                  </p>
              )}

              {successMessage && (
                  <p
                      className={`${styles.message} ${styles.successMessage}`}
                      role="status"
                  >
                    {successMessage}
                  </p>
              )}

              {/* Ações */}
              <div className={styles.formActions}>
                <button
                    type="submit"
                    name="action"
                    value="save"
                    disabled={saving || !firebaseUid}
                    className={styles.secondaryButton}
                >
                  {saving ? "A guardar..." : "Guardar alterações"}
                </button>

                <button
                    type="submit"
                    name="action"
                    value="draft"
                    disabled={saving || !firebaseUid}
                    className={styles.secondaryButton}
                >
                  Guardar como rascunho
                </button>

                <button
                    type="submit"
                    name="action"
                    value="publish"
                    disabled={saving || !firebaseUid}
                    className={styles.primaryButton}
                >
                  {saving ? "A guardar..." : "Publicar"}
                </button>
              </div>
            </form>
        )}
      </section>
  );
}

export default HomepageCMS;

