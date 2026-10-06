import { Link } from 'react-router-dom';
import type { ScreenDefinition } from '../app/navigation';
import { BrandMark, Icon } from './Icons';
export function EmptyScreen({ screen }: { screen: ScreenDefinition }) {
  return <section className="page" aria-labelledby="page-title">
    <div className="page-intro">
      <p className="eyebrow"><span aria-hidden="true" />{screen.eyebrow}</p>
      <h1 id="page-title">{screen.heading}</h1>
      <p className="page-description">{screen.description}</p>
      <div className="intro-geometry" aria-hidden="true" />
    </div>
    <div className="empty-space">
      <BrandMark className="empty-mark" />
      <p className="empty-message">{screen.emptyMessage}</p>
      {screen.path === '*' && <Link className="text-link" to="/dashboard">Volver al dashboard <Icon name="arrow" /></Link>}
    </div>
  </section>;
}
