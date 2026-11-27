import React, { useEffect, useId, useState } from "react";
import { X } from "lucide-react";

function RecordDialog({ title, fields, initialValue = {}, onClose, onSave }) {
  const formId = useId();
  const [values, setValues] = useState(() => Object.fromEntries(
    fields.map((field) => [
      field.name,
      initialValue[field.name] ?? field.defaultValue ?? (field.type === "select" ? field.options[0]?.value : field.type === "number" ? "0" : "")
    ])
  ));

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  function submit(event) {
    event.preventDefault();
    onSave(values);
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="record-dialog" role="dialog" aria-modal="true" aria-labelledby={`${formId}-title`}>
        <div className="dialog-heading">
          <h2 id={`${formId}-title`}>{title}</h2>
          <button className="icon-action" type="button" aria-label="Close dialog" onClick={onClose}><X size={19} /></button>
        </div>
        <form onSubmit={submit}>
          <div className="dialog-fields">
            {fields.map((field) => {
              const id = `${formId}-${field.name}`;
              return (
                <label className={`form-field ${field.wide ? "wide" : ""}`} htmlFor={id} key={field.name}>
                  <span>{field.label}</span>
                  {field.type === "select" ? (
                    <select id={id} aria-label={field.label} required={field.required !== false} value={values[field.name]} onChange={(event) =>
                      setValues((current) => ({ ...current, [field.name]: event.target.value }))
                    }>
                      {field.options.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
                    </select>
                  ) : field.type === "textarea" ? (
                    <textarea id={id} aria-label={field.label} rows={3} value={values[field.name]} required={field.required === true} placeholder={field.placeholder || ""}
                      onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))} />
                  ) : (
                    <input id={id} aria-label={field.label} type={field.type || "text"} value={values[field.name]} required={field.required !== false}
                      min={field.min} max={field.max} step={field.step}
                      placeholder={field.placeholder || ""}
                      onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))} />
                  )}
                </label>
              );
            })}
          </div>
          <div className="dialog-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button">Save</button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default RecordDialog;
