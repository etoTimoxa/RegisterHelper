import { useState, useEffect } from 'react';
import { FiUser, FiMail, FiBriefcase, FiPhone, FiAward } from 'react-icons/fi';

const FIELD_CONFIG = {
  name: { label: 'Имя Фамилия', type: 'text', icon: FiUser, placeholder: 'Иван Иванов', required: true },
  email: { label: 'Email', type: 'email', icon: FiMail, placeholder: 'ivan@mail.ru', required: false },
  company: { label: 'Компания', type: 'text', icon: FiBriefcase, placeholder: 'ООО «Пример»', required: false },
  phone: { label: 'Телефон', type: 'tel', icon: FiPhone, placeholder: '+7 (999) 123-45-67', required: false },
  position: { label: 'Должность', type: 'text', icon: FiAward, placeholder: 'Менеджер', required: false },
};

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
  return /^[\d\s+()-]{10,}$/.test(phone);
}

export default function RegistrationForm({ fields, eventName, logo, color, onSubmit, initialValues = {}, preview = false }) {
  const [values, setValues] = useState({
    name: initialValues.name || '',
    email: initialValues.email || '',
    company: initialValues.company || '',
    phone: initialValues.phone || '',
    position: initialValues.position || '',
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeFields = fields?.length ? fields : ['name', 'email', 'company'];

  useEffect(() => {
    setValues((prev) => ({ ...prev, ...initialValues }));
  }, [initialValues]);

  const validate = (fieldValues = values) => {
    const newErrors = {};

    activeFields.forEach((fieldId) => {
      const config = FIELD_CONFIG[fieldId];
      const value = fieldValues[fieldId]?.trim() || '';

      if (fieldId === 'name' && !value) {
        newErrors.name = 'Укажите имя и фамилию';
      }
      if (fieldId === 'email' && value && !validateEmail(value)) {
        newErrors.email = 'Некорректный email';
      }
      if (fieldId === 'phone' && value && !validatePhone(value)) {
        newErrors.phone = 'Некорректный телефон';
      }
    });

    return newErrors;
  };

  const handleChange = (fieldId, value) => {
    const newValues = { ...values, [fieldId]: value };
    setValues(newValues);

    if (touched[fieldId]) {
      setErrors(validate(newValues));
    }
  };

  const handleBlur = (fieldId) => {
    setTouched((prev) => ({ ...prev, [fieldId]: true }));
    setErrors(validate());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (preview) return;
    const allTouched = {};
    activeFields.forEach((f) => { allTouched[f] = true; });
    setTouched(allTouched);

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="registration-form">
      <header className="form-header" style={{ backgroundColor: color }}>
        {logo && <img src={logo} alt="Логотип" className="form-logo" />}
        <h1>{eventName || 'Регистрация'}</h1>
      </header>

      <form onSubmit={handleSubmit} className="form-body" noValidate>
        {activeFields.map((fieldId) => {
          const config = FIELD_CONFIG[fieldId];
          if (!config) return null;
          const Icon = config.icon;

          return (
            <div key={fieldId} className={`form-field ${errors[fieldId] ? 'has-error' : ''}`}>
              <label htmlFor={fieldId}>
                <Icon aria-hidden />
                {config.label}
                {fieldId === 'name' && <span className="required">*</span>}
              </label>
              <input
                id={fieldId}
                type={config.type}
                value={values[fieldId]}
                onChange={(e) => handleChange(fieldId, e.target.value)}
                onBlur={() => handleBlur(fieldId)}
                placeholder={config.placeholder}
                autoComplete={fieldId === 'name' ? 'name' : fieldId}
              />
              {errors[fieldId] && <span className="field-error">{errors[fieldId]}</span>}
            </div>
          );
        })}

        <button type="submit" className="btn btn-primary btn-lg" disabled={isSubmitting || preview}>
          {isSubmitting ? (
            <>
              <span className="spinner" />
              Генерация бейджа...
            </>
          ) : (
            'Получить бейдж'
          )}
        </button>
      </form>
    </div>
  );
}
