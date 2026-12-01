import React, { useId, useRef, useState } from "react";
import { ApiError, type Api, type School } from "./auth";
import { Button, Icon, Modal } from "./ui";

type Category = "bug" | "feature" | "question" | "other";

const CATEGORIES: { value: Category; label: string }[] = [
  { value: "bug", label: "Kendala / Bug" },
  { value: "feature", label: "Saran fitur" },
  { value: "question", label: "Pertanyaan penggunaan" },
  { value: "other", label: "Lainnya" },
];

const SUPPORT_EMAIL = "hello@atursetir.com";

type FormValues = {
  category: Category;
  subject: string;
  message: string;
};

type FieldErrors = Partial<Record<"subject" | "message", string>>;

function validateField(name: "subject" | "message", value: string) {
  const trimmed = value.trim();
  if (name === "subject") {
    if (!trimmed) return "Subjek singkat wajib diisi.";
    if (trimmed.length < 4)
      return "Subjek minimal 4 karakter agar mudah ditindaklanjuti.";
    if (trimmed.length > 120) return "Subjek maksimal 120 karakter.";
  }
  if (name === "message") {
    if (!trimmed) return "Detail masukan atau keluhan wajib diisi.";
    if (trimmed.length < 10) return "Tuliskan detail minimal 10 karakter.";
    if (trimmed.length > 1000) return "Detail maksimal 1000 karakter.";
  }
  return "";
}

export function SupportModal({
  school,
  userEmail,
  pageTitle,
  demo = false,
  api,
  onLoginAgain,
  onClose,
}: {
  school: School | null;
  userEmail?: string;
  pageTitle: string;
  demo?: boolean;
  api?: Api;
  onLoginAgain?: () => void;
  onClose: () => void;
}) {
  const idPrefix = useId();
  const [values, setValues] = useState<FormValues>({
    category: "bug",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [unauthorized, setUnauthorized] = useState(false);
  const pending = useRef(false);

  const categoryLabel =
    CATEGORIES.find((item) => item.value === values.category)?.label ||
    "Masukan";
  const schoolLabel = school?.name || "Belum ada sekolah";
  const accountLabel = userEmail || (demo ? "Mode demo" : "Pengguna masuk");
  function handleBlur(name: "subject" | "message", value: string) {
    if (!value && !errors[name]) return;
    setErrors((current) => ({
      ...current,
      [name]: validateField(name, value),
    }));
  }

  function handleChange(name: "subject" | "message", value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) {
      setErrors((current) => ({
        ...current,
        [name]: validateField(name, value),
      }));
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const nextErrors: FieldErrors = {
      subject: validateField("subject", values.subject),
      message: validateField("message", values.message),
    };
    setErrors(nextErrors);
    const firstInvalid = (["subject", "message"] as const).find(
      (key) => nextErrors[key],
    );
    if (firstInvalid) {
      const element = event.currentTarget.elements.namedItem(
        firstInvalid,
      ) as HTMLElement | null;
      element?.focus();
      return;
    }
    if (!CATEGORIES.some((item) => item.value === values.category)) {
      setSubmitError("Pilih jenis masukan yang valid.");
      return;
    }
    if (demo) {
      setSubmitted(true);
      return;
    }
    pending.current = true;
    setBusy(true);
    setSubmitError("");
    setUnauthorized(false);
    try {
      if (!api) throw new ApiError("Sesi tidak tersedia.", 401);
      await api("/support-feedback", "POST", {
        category: values.category,
        subject: values.subject.trim(),
        message: values.message.trim(),
        ...(pageTitle ? { page: pageTitle.slice(0, 60) } : {}),
      });
      setSubmitted(true);
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0;
      setUnauthorized(status === 401);
      setSubmitError(
        status === 400
          ? "Input belum valid. Periksa kembali isi form."
          : status === 401
            ? "Sesi tidak dapat diverifikasi. Silakan masuk ulang."
            : status === 403
              ? "Email akun belum terverifikasi. Periksa email untuk verifikasi akun."
              : status === 429
                ? "Batas 5 laporan per jam tercapai. Coba lagi nanti."
                : status === 0
                  ? "Status pengiriman belum pasti. Laporan mungkin sudah tersimpan; periksa sebelum mengirim ulang."
                  : "Gagal mengirim laporan. Silakan coba lagi nanti.",
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function resetForm() {
    setValues({ category: "bug", subject: "", message: "" });
    setErrors({});
    setSubmitted(false);
  }

  return (
    <Modal
      title="Bantuan & Masukan"
      desc="Laporkan kendala aplikasi atau kirim saran pengembangan AturSetir."
      onClose={() => {
        if (!pending.current) onClose();
      }}
    >
      {submitted ? (
        <>
          <div className="modal-content support-body">
            <div className="support-sent" role="status">
              <span className="support-sent-icon" aria-hidden="true">
                <Icon name="check" />
              </span>
              <div>
                <strong>
                  {demo ? "Simulasi masukan selesai" : "Laporan sudah diterima"}
                </strong>
                <p>
                  {demo
                    ? "Masukan ini hanya simulasi dan tidak dikirim."
                    : "Laporan Anda sudah tersimpan. Terima kasih atas masukannya."}
                </p>
              </div>
            </div>
            <div className="support-summary">
              <div className="detail-row">
                <span>Jenis</span>
                <strong>{categoryLabel}</strong>
              </div>
              <div className="detail-row">
                <span>Subjek</span>
                <strong>{values.subject.trim()}</strong>
              </div>
              <div className="detail-row">
                <span>Pesan</span>
                <strong className="support-message-preview">
                  {values.message.trim()}
                </strong>
              </div>
              <div className="detail-row">
                <span>Konteks</span>
                <strong>{`${schoolLabel} · ${pageTitle}`}</strong>
              </div>
            </div>
          </div>
          <div className="modal-foot support-foot">
            <Button onClick={resetForm}>Buat masukan lain</Button>
            <Button variant="primary" onClick={onClose}>
              Tutup
            </Button>
          </div>
        </>
      ) : (
        <form noValidate onSubmit={handleSubmit} data-form="support-feedback">
          <div className="modal-content support-body">
            <div className="form-grid">
              <div className="form-field span-2">
                <label htmlFor={`${idPrefix}-category`}>Jenis masukan</label>
                <select
                  id={`${idPrefix}-category`}
                  name="category"
                  value={values.category}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      category: event.target.value as Category,
                    }))
                  }
                >
                  {CATEGORIES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field span-2">
                <label htmlFor={`${idPrefix}-subject`}>Subjek singkat *</label>
                <input
                  id={`${idPrefix}-subject`}
                  name="subject"
                  type="text"
                  maxLength={120}
                  placeholder="Contoh: Tidak bisa mengubah jam sesi di halaman Jadwal"
                  value={values.subject}
                  required
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={
                    errors.subject ? `${idPrefix}-subject-error` : undefined
                  }
                  onBlur={(event) => handleBlur("subject", event.target.value)}
                  onChange={(event) =>
                    handleChange("subject", event.target.value)
                  }
                />
                {errors.subject && (
                  <small
                    id={`${idPrefix}-subject-error`}
                    className="field-error"
                    role="alert"
                  >
                    {errors.subject}
                  </small>
                )}
              </div>

              <div className="form-field span-2">
                <label htmlFor={`${idPrefix}-message`}>
                  Detail kendala atau masukan *
                </label>
                <textarea
                  id={`${idPrefix}-message`}
                  name="message"
                  maxLength={1000}
                  placeholder="Jelaskan langkah yang dilakukan, pesan error yang muncul, atau saran yang diharapkan…"
                  value={values.message}
                  required
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={`${idPrefix}-message-hint${errors.message ? ` ${idPrefix}-message-error` : ""}`}
                  onBlur={(event) => handleBlur("message", event.target.value)}
                  onChange={(event) =>
                    handleChange("message", event.target.value)
                  }
                />
                <span id={`${idPrefix}-message-hint`} className="hint">
                  Jangan sertakan kata sandi atau data sensitif di dalam pesan.
                </span>
                {errors.message && (
                  <small
                    id={`${idPrefix}-message-error`}
                    className="field-error"
                    role="alert"
                  >
                    {errors.message}
                  </small>
                )}
              </div>
            </div>

            {submitError && (
              <p className="form-error visible" role="alert">
                {submitError}{" "}
                {unauthorized && onLoginAgain && (
                  <button
                    type="button"
                    className="inline-link"
                    onClick={onLoginAgain}
                  >
                    Masuk ulang
                  </button>
                )}
              </p>
            )}
          </div>

          <div className="modal-foot support-foot">
            <Button data-action="close-modal" onClick={onClose} disabled={busy}>
              Batal
            </Button>
            <Button variant="primary" type="submit" disabled={busy}>
              {busy ? "Mengirim..." : "Kirim masukan"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
