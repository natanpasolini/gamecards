import { createRoot } from 'react-dom/client'
import { App } from './App'
import { readBrowserLibrary } from './features/library/services/legacyStorage'
import { RecoveryScreen } from './features/settings/components/RecoveryScreen'
import './styles/tailwind.css'

const root = document.getElementById('root')
if (!root) throw new Error('Estrutura do Gamecards ausente')

const startup = readBrowserLibrary()
createRoot(root).render(
  startup.status === 'ready' ? (
    <App saved={startup.saved} />
  ) : (
    <RecoveryScreen
      damaged={startup.status === 'recovery' ? startup.damaged : undefined}
    />
  ),
)
