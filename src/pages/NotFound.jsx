import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
export default function NotFound() {
  return (
    <section className="nf"><Seo title="Page not found | Tayyab Construction Company" desc="The page you are looking for could not be found." path="/404/" />
      <div className="wrap"><p className="eyebrow"><span className="dot" />404</p><h1>This page isn't on the plan.</h1><p className="lead">The page you are looking for has moved or does not exist.</p><Link className="btn btn-accent" to="/">Back to home</Link></div>
    </section>
  );
}
