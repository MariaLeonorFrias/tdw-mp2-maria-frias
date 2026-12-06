import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";

import { auth } from "../../firebase/Firebaseconfig";
import { supabase } from "../../supabase/supabaseService";

import {
  uploadFile,
  deleteFile,
  getSignedUrl,
  STORAGE_BUCKETS,
} from "../../supabase/storageService";
import styles from "../cms_css/ProjetosCMS.module.css";

const emptyForm = {
  full_name: "",
  professional_title: "",
  biography: "",
  location: "",
  email: "",
  profile_image: "",
  cv_url: "",
};

  function SobreCMS() {
  const [formData, setFormData] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [firebaseUid, setFirebaseUid] = useState(null);

  // Ficheiros selecionados
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedCV, setSelectedCV] = useState(null);

  // URLs temporárias para apresentação
  const [storedImageUrl, setStoredImageUrl] = useState("");
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [cvPreviewUrl, setCvPreviewUrl] = useState("");

  // Pré-visualização da imagem selecionada
  useEffect(() => {
    if (!selectedImage) {
      setImagePreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(selectedImage);
    setImagePreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedImage]);

  // Carregar perfil
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      setErrorMessage("");
      setSuccessMessage("");

      if (!user) {
        setFirebaseUid(null);
        setFormData(emptyForm);
        setStoredImageUrl("");
        setCvPreviewUrl("");
        setSelectedImage(null);
        setSelectedCV(null);
        setLoading(false);

        setErrorMessage("Inicia sessão para consultar e gerir o teu perfil.");

        return;
      }

      setFirebaseUid(user.uid);

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select(
            `
                        id,
                        full_name,
                        professional_title,
                        biography,
                        location,
                        email,
                        profile_image,
                        cv_url
                    `
          )
          .eq("firebase_uid", user.uid)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          setFormData({
            full_name: data.full_name || "",
            professional_title: data.professional_title || "",
            biography: data.biography || "",
            location: data.location || "",
            email: data.email || "",
            profile_image: data.profile_image || "",
            cv_url: data.cv_url || "",
          });

          // Gerar URL temporária da fotografia privada
          if (data.profile_image) {
            const imageUrl = await getSignedUrl(STORAGE_BUCKETS.PROFILE, data.profile_image);

            setStoredImageUrl(imageUrl);
          } else {
            setStoredImageUrl("");
          }

          // Gerar URL temporária do CV
          if (data.cv_url) {
            const cvUrl = await getSignedUrl(STORAGE_BUCKETS.PROFILE, data.cv_url);

            setCvPreviewUrl(cvUrl);
          } else {
            setCvPreviewUrl("");
          }
        } else {
          setFormData(emptyForm);
          setStoredImageUrl("");
          setCvPreviewUrl("");
        }

        setSelectedImage(null);
        setSelectedCV(null);
      } catch (error) {
        console.error("Erro ao carregar perfil:", error);

        setErrorMessage("Não foi possível carregar os dados do perfil.");
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  // Alterações dos campos de texto
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  }

  // Selecionar fotografia
  function handleImageChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrorMessage("Seleciona uma imagem JPG, PNG ou WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("A imagem não pode exceder 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedImage(file);
    setErrorMessage("");
    setSuccessMessage("");
  }

  // Selecionar CV
  function handleCVChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
      setErrorMessage("O currículo deve estar em formato PDF.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("O CV não pode exceder 10 MB.");
      event.target.value = "";
      return;
    }

    setSelectedCV(file);
    setErrorMessage("");
    setSuccessMessage("");
  }

  // Guardar perfil e ficheiros
  async function handleSubmit(event) {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    const user = auth.currentUser;

    if (!user || user.uid !== firebaseUid) {
      setErrorMessage("Inicia sessão para guardar as alterações.");
      return;
    }

    setSaving(true);

    const uploadedFiles = [];

    try {
      // Consultar perfil existente
      const { data: existingProfile, error: lookupError } = await supabase
        .from("profiles")
        .select("id, profile_image, cv_url")
        .eq("firebase_uid", user.uid)
        .maybeSingle();

      if (lookupError) throw lookupError;

      let newProfileImage = existingProfile?.profile_image || "";
      let newCV = existingProfile?.cv_url || "";

      // Upload da fotografia
      if (selectedImage) {
        newProfileImage = await uploadFile({
          bucket: STORAGE_BUCKETS.PROFILE,
          file: selectedImage,
          firebaseUid: user.uid,
          folder: "profile",
          allowedTypes: ["image/jpeg", "image/png", "image/webp"],
          maxSizeMB: 5,
        });

        uploadedFiles.push({
          bucket: STORAGE_BUCKETS.PROFILE,
          path: newProfileImage,
        });
      }

      // Upload do CV
      if (selectedCV) {
        newCV = await uploadFile({
          bucket: STORAGE_BUCKETS.PROFILE,
          file: selectedCV,
          firebaseUid: user.uid,
          folder: "documents",
          allowedTypes: ["application/pdf"],
          maxSizeMB: 10,
        });

        uploadedFiles.push({
          bucket: STORAGE_BUCKETS.PROFILE,
          path: newCV,
        });
      }

      // Preparar dados para a tabela
      const profileData = {
        ...formData,
        profile_image: newProfileImage || null,
        cv_url: newCV || null,
        firebase_uid: user.uid,
        updated_at: new Date().toISOString(),
      };

      // Atualizar ou criar perfil
      const result = existingProfile
        ? await supabase
            .from("profiles")
            .update(profileData)
            .eq("id", existingProfile.id)
            .select("id")
            .single()
        : await supabase
            .from("profiles")
            .insert({
              ...profileData,
              status: "RASCUNHO",
            })
            .select("id")
            .single();

      if (result.error) throw result.error;

      // Atualizar estado local
      setFormData((current) => ({
        ...current,
        profile_image: newProfileImage,
        cv_url: newCV,
      }));

      // Gerar novas URLs temporárias
      if (newProfileImage) {
        const url = await getSignedUrl(STORAGE_BUCKETS.PROFILE, newProfileImage);

        setStoredImageUrl(url);
      }

      if (newCV) {
        const url = await getSignedUrl(STORAGE_BUCKETS.PROFILE, newCV);

        setCvPreviewUrl(url);
      }

      setSelectedImage(null);
      setSelectedCV(null);

      // Eliminar ficheiros anteriores apenas depois
      // de a atualização da base de dados ter sucesso
      if (existingProfile?.profile_image && existingProfile.profile_image !== newProfileImage) {
        await deleteFile(STORAGE_BUCKETS.PROFILE, existingProfile.profile_image).catch((error) =>
          console.warn("Não foi possível eliminar a imagem anterior:", error)
        );
      }

      if (existingProfile?.cv_url && existingProfile.cv_url !== newCV) {
        await deleteFile(STORAGE_BUCKETS.PROFILE, existingProfile.cv_url).catch((error) =>
          console.warn("Não foi possível eliminar o CV anterior:", error)
        );
      }

      setSuccessMessage("Perfil e ficheiros guardados com sucesso.");
    } catch (error) {
      console.error("Erro ao guardar perfil:", error);

      // Limpar uploads novos se a gravação falhar
      await Promise.all(
        uploadedFiles.map(({ bucket, path }) =>
          deleteFile(bucket, path).catch((cleanupError) =>
            console.warn("Erro na limpeza do ficheiro:", cleanupError)
          )
        )
      );

      setErrorMessage("Não foi possível guardar as alterações. Tenta novamente.");
    } finally {
      setSaving(false);
    }
  }

  const displayedImage = imagePreviewUrl || storedImageUrl;

  return (
    <section className={`${styles.page} ${styles.profilePage}`}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Sobre Mim</h1>
          <p className={styles.description}>Gestão de página</p>
        </div>
      </header>

      {loading ? (
        <p className={styles.loading} role="status">
          A carregar os dados do perfil...
        </p>
      ) : (
        <form onSubmit={handleSubmit} className={styles.profileForm}>
          <section className={styles.editorSection}>
            <div className={styles.editorSectionHeader}>
              <div>
                <p className={styles.eyebrow}>01 — Identificação</p>
                <h2 className={styles.editorSectionTitle}>Apresentação profissional</h2>
                <p className={styles.editorSectionDescription}>
                  Define a identidade e apresentação profissional.
                </p>
              </div>
            </div>
            <div className={styles.fieldGrid}>
              <div className={`${styles.field} ${styles.fieldWide}`}>
                <label htmlFor="full_name">
                  Nome completo
                </label>

                <input
                  id="full_name"
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  value={formData.full_name}
                  onChange={handleChange}
                  className={styles.input}
                />
              </div>

              <div className={`${styles.field} ${styles.fieldWide}`}>
                <label htmlFor="professional_title">
                  Título profissional
                </label>

                <input
                  id="professional_title"
                  name="professional_title"
                  type="text"
                  value={formData.professional_title}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="Ex.: Designer de comunicação"
                />
              </div>

              <div className={`${styles.field} ${styles.fieldWide}`}>
                <label htmlFor="biography">
                  Biografia
                </label>

                <textarea
                  id="biography"
                  name="biography"
                  rows={6}
                  value={formData.biography}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="Escreve uma breve apresentação profissional."
                />
              </div>
            </div>
          </section>

          <section className={styles.editorSection}>
            <div className={styles.editorSectionHeader}>
              <div>
                <p className={styles.eyebrow}>02 — Contacto</p>
                <h2 className={styles.editorSectionTitle}>Informação de contacto</h2>
                <p className={styles.editorSectionDescription}>
                  Informação de contacto apresentada no portefólio.
                </p>
              </div>
            </div>
            <div className={styles.fieldGrid}>
              <div className={styles.field}>
                <label htmlFor="location">
                  Localização
                </label>

                <input
                  id="location"
                  name="location"
                  type="text"
                  autoComplete="address-level2"
                  value={formData.location}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="Ex.: Lisboa, Portugal"
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="email">
                  Email de contacto
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="nome@exemplo.pt"
                />
              </div>
            </div>
          </section>

          <section className={styles.editorSection}>
            <div className={styles.editorSectionHeader}>
              <div>
                <p className={styles.eyebrow}>03 — Ficheiros</p>
                <h2 className={styles.editorSectionTitle}>Fotografia e currículo</h2>
                <p className={styles.editorSectionDescription}>
                  Gere a fotografia de perfil e o currículo.
                </p>
              </div>
            </div>

            <div className={styles.profileFileGrid}>
              <div className={styles.field}>
                <label htmlFor="profile_image">Fotografia de perfil</label>
                <div className={styles.profileImageRow}>
                  <div className={styles.profileImagePreview}>
                    {displayedImage ? (
                      <img src={displayedImage} alt="Pré-visualização do perfil" />
                    ) : (
                      <div className={styles.profileImagePlaceholder}>Sem imagem</div>
                    )}
                  </div>
                  <div className={styles.profileFileControls}>
                    <input
                      id="profile_image"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                      className={styles.fileInput}
                    />
                    <p className={styles.helpText}>JPG, PNG ou WebP. Máximo 5 MB.</p>
                    {selectedImage && (
                      <p className={styles.uploadName}>Nova imagem selecionada: {selectedImage.name}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="cv_file">Curriculum Vitae</label>
                {formData.cv_url && (
                  <div className={styles.documentCard}>
                    <span className={styles.documentIcon} aria-hidden="true">PDF</span>
                    <div className={styles.documentInfo}>
                      <p className={styles.documentStatus}>CV guardado</p>
                      <p className={styles.documentName}>{formData.cv_url.split("/").pop()}</p>
                    </div>
                    {cvPreviewUrl && (
                      <a href={cvPreviewUrl} target="_blank" rel="noopener noreferrer" className={styles.documentLink}>
                        Consultar
                      </a>
                    )}
                  </div>
                )}
                <input
                  id="cv_file"
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleCVChange}
                  className={styles.fileInput}
                />
                <p className={styles.helpText}>Documento PDF. Máximo 10 MB.</p>
                {selectedCV && (
                  <p className={styles.uploadName}>Novo CV selecionado: {selectedCV.name}</p>
                )}
              </div>
            </div>
          </section>

          {errorMessage && (
            <p className={`${styles.message} ${styles.errorMessage}`} role="alert">{errorMessage}</p>
          )}
          {successMessage && (
            <p className={`${styles.message} ${styles.successMessage}`} role="status">{successMessage}</p>
          )}

          <div className={styles.formActions}>
            <button
              type="submit"
              disabled={saving || !firebaseUid}
              className={styles.primaryButton}
            >
              {saving ? "A guardar..." : "Guardar alterações"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export default SobreCMS;
