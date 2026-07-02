import { useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import BadgeCanvas from '../components/BadgeCanvas';
import BadgeActions from '../components/BadgeActions';
import { parseBadgeParams, buildRegisterUrl, normalizeColor } from '../utils/urlUtils';
import { DEFAULT_EVENT_COLOR } from '../constants';

export default function BadgePage() {
  const [searchParams] = useSearchParams();
  const canvasRef = useRef(null);

  const params = useMemo(() => parseBadgeParams(searchParams), [searchParams]);

  const badgeData = useMemo(
    () => ({
      name: params.name,
      email: params.email,
      company: params.company,
      phone: params.phone,
      position: params.position,
      event: params.event,
      color: params.color || DEFAULT_EVENT_COLOR,
      logo: params.logo,
      badge_id: params.badge_id,
    }),
    [params],
  );

  const canvasData = useMemo(
    () => ({
      name: params.name,
      email: params.email,
      company: params.company,
      phone: params.phone,
      position: params.position,
      eventName: params.event,
      color: normalizeColor(params.color || DEFAULT_EVENT_COLOR),
      logo: params.logo,
      badge_id: params.badge_id,
    }),
    [params],
  );

  const registerUrl = useMemo(() => {
    const fields = [];
    if (params.name) fields.push('name');
    if (params.email) fields.push('email');
    if (params.company) fields.push('company');
    if (params.phone) fields.push('phone');
    if (params.position) fields.push('position');

    return buildRegisterUrl('/register', {
      event: params.event,
      color: params.color,
      fields: fields.length ? fields : ['name', 'email', 'company'],
      logo: params.logo,
    });
  }, [params]);

  if (!params.name) {
    return (
      <div className="page badge-page">
        <div className="empty-state">
          <h1>Бейдж не найден</h1>
          <p>Данные участника отсутствуют. Пройдите регистрацию.</p>
          <a href="/register" className="btn btn-primary">Зарегистрироваться</a>
        </div>
      </div>
    );
  }

  return (
    <div className="page badge-page">
      <div className="badge-container print-area">
        <BadgeCanvas data={canvasData} ref={canvasRef} />
      </div>
      <BadgeActions
        canvasRef={canvasRef}
        badgeData={badgeData}
        registerUrl={registerUrl}
      />
    </div>
  );
}
