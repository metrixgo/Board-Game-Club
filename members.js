const STORAGE_KEY = "boardGameClubMembers";

class Member {
  constructor({ id, name, title, bio, imageDataUrl }) {
    this.id = id;
    this.name = name;
    this.title = title;
    this.bio = bio;
    this.imageDataUrl = imageDataUrl;
  }
}

const state = {
  members: loadMembers(),
};

const refs = {
  memberList: document.getElementById("member-list"),
  form: document.getElementById("add-member-form"),
};

function loadMembers() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((member) => new Member(member));
  } catch {
    return [];
  }
}

function saveMembers() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.members));
}

function renderMembers() {
  refs.memberList.innerHTML = state.members
    .map(
      (member) => `
      <article class="flip-card">
        <div class="flip-inner">
          <div class="flip-front">
            <img class="member-photo" src="${member.imageDataUrl}" alt="" />
            <h3>${member.name}</h3>
            <p class="small">${member.title}</p>
          </div>
          <div class="flip-back">
            <p>${member.bio}</p>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error());
    reader.readAsDataURL(file);
  });
}

async function handleAddMember(event) {
  event.preventDefault();

  const formData = new FormData(refs.form);
  const imageFile = formData.get("imageFile");
  if (!(imageFile instanceof File) || imageFile.size === 0) return;

  const imageDataUrl = await readImageAsDataUrl(imageFile);
  state.members.push(
    new Member({
      id: crypto.randomUUID(),
      name: String(formData.get("name")).trim(),
      title: String(formData.get("title")).trim(),
      bio: String(formData.get("bio")).trim(),
      imageDataUrl,
    })
  );

  saveMembers();
  renderMembers();
  refs.form.reset();
}

refs.form.addEventListener("submit", (event) => {
  handleAddMember(event).catch(() => {});
});

renderMembers();
