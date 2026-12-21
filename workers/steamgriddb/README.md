# SteamGridDB

No ambiente local, rode `npm run dev`. Em **Configurações → Integrações**,
abra a ajuda do SteamGridDB para obter uma chave. Cole a chave no campo e pressione **Enter** para validar e salvar.
No criador ou editor, abra **Aparência → SteamGridDB**, escolha um jogo e
use uma das capas na prévia. O Vite encaminha as consultas durante o desenvolvimento.

Para habilitar no GitHub Pages quando houver autorização para publicar,
implante o Worker de `workers/steamgriddb` com o Wrangler e configure a variável
de repositório `VITE_STEAMGRIDDB_GATEWAY` com a URL HTTPS do Worker.
O workflow de Pages lê essa variável na build. `GAMECARDS_ORIGIN` no Worker
deve corresponder à origem do site, sem o caminho do repositório.

A variável contém apenas a URL do Worker. Cada usuário fornece a própria chave
pelo formulário. O Worker encaminha a chave ao SteamGridDB e não a armazena.
