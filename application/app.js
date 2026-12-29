const base = supabase.createClient(ADRESSE, CLE_PUBLIQUE);
const $ = (id) => document.getElementById(id);
const dire = (texte) => ($("message").textContent = texte);

async function afficher() {
  const { data } = await base.auth.getSession();
  const connecte = Boolean(data.session);
  $("compte").hidden = connecte;
  $("espace").hidden = !connecte;
  if (!connecte) return;
  dire(`Connecté : ${data.session.user.email}`);
  const { data: demandes, error } = await base.from("demandes").select().order("id");
  if (error) return dire(`Lecture refusée : ${error.message}`);
  $("liste").replaceChildren(
    ...demandes.map((d) => {
      const li = document.createElement("li");
      li.textContent = `${d.titre} · ${d.statut} `;
      if (d.statut === "nouvelle") {
        const b = document.createElement("button");
        b.textContent = "Terminer";
        b.onclick = async () => {
          await base.from("demandes").update({ statut: "terminee" }).eq("id", d.id);
          afficher();
        };
        li.append(b);
      }
      return li;
    }),
  );
}
const identifiants = () => ({ email: $("email").value, password: $("passe").value });
$("compte").onsubmit = async (e) => {
  e.preventDefault();
  const { error } = await base.auth.signInWithPassword(identifiants());
  if (error) return dire(`Connexion refusée : ${error.message}`);
  afficher();
};
$("inscription").onclick = async () => {
  if (!$("compte").reportValidity()) return;
  const { data, error } = await base.auth.signUp(identifiants());
  if (error) return dire(`Compte refusé : ${error.message}`);
  if (!data.session) return dire("La confirmation par e-mail est encore active.");
  afficher();
};
$("ajout").onsubmit = async (e) => {
  e.preventDefault();
  const { error } = await base.from("demandes").insert({ titre: $("titre").value });
  if (error) return dire(`Ajout refusé : ${error.message}`);
  $("titre").value = "";
  afficher();
};
$("sortie").onclick = async () => {
  await base.auth.signOut();
  $("liste").replaceChildren();
  dire("Déconnecté.");
  afficher();
};
afficher();
