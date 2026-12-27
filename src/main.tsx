import { render } from 'preact';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import '@fontsource/atkinson-hyperlegible-mono/latin-500.css';
import '@fontsource/bagel-fat-one/latin-400.css';
import './styles/app.css';
import { openRepo } from './storage/repo';
import { App } from './ui/App';

const root = document.getElementById('app') as HTMLElement;
const repo = await openRepo();
const [learners, active] = await Promise.all([repo.list(), repo.getActive()]);
render(<App repo={repo} first={learners.sort((a, b) => a.profile.createdAt.localeCompare(b.profile.createdAt))} active={active} />, root);
