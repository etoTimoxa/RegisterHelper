import { useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import RegistrationForm from '../components/RegistrationForm';
import { parseRegisterParams, buildBadgeUrl, normalizeColor } from '../utils/urlUtils';
import { generateBadgeId } from '../utils/canvasUtils';
import { DEFAULT_EVENT_COLOR, DEFAULT_EVENT_NAME, DEFAULT_FIELDS } from '../constants';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const params = useMemo(() => parseRegisterParams(searchParams), [searchParams]);

  const eventName = params.event || DEFAULT_EVENT_NAME;
  const color = normalizeColor(params.color || DEFAULT_EVENT_COLOR);
  const fields = params.fields || DEFAULT_FIELDS;
  const logo = params.logo || '';

  const handleSubmit = async (values) => {
    const badge_id = await generateBadgeId({
      name: values.name,
      email: values.email,
      company: values.company,
      event: eventName,
    });

    const badgeParams = {
      name: values.name.trim(),
      email: values.email?.trim() || '',
      company: values.company?.trim() || '',
      phone: values.phone?.trim() || '',
      position: values.position?.trim() || '',
      event: eventName,
      color: (params.color || DEFAULT_EVENT_COLOR).replace('#', ''),
      logo,
      badge_id,
    };

    const url = buildBadgeUrl(badgeParams);
    navigate(url.replace(window.location.origin, ''));
  };

  return (
    <div className="page register-page">
      <RegistrationForm
        fields={fields}
        eventName={eventName}
        logo={logo}
        color={color}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
