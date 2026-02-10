/* =========================
   Custom Jewelry Builder
   Student-friendly jQuery version
   Uses your HTML IDs:
   baseOptions, chainOptions, lengthOptions, charmOptions
   baseResult, chainResult, lengthResult, charmResult, totalResult
========================= */

// ---------- 1) State (what the user has selected) ----------
const state = {
  baseId: null,
  chainTypeId: null,
  lengthId: null,
  selectedCharms: [], // array of charm ids
  total: 0
};

// ---------- 2) Mock data (matches your DB structure) ----------
// From your SQL: categories exist, chain_types exists (maybe 1 item), lengths exist.
// Charms are missing in inserts, so we mock charms + compatibility for now.
const mockData = {
  categories: [
    { id: 1, name: "Necklace" },
    { id: 2, name: "Bracelet" }
  ],

  // IMPORTANT: keep this key EXACT: chain_types (your error was undefined before)
  chain_types: [
    // From your dump (example). If backend adds more, you can extend this list.
    { id: 1, category_id: 1, name: "Gold Link", material: "Gold", base_price: 50 },
    { id: 2, category_id: 1, name: "Silver Rope", material: "Silver", base_price: 35 },
    { id: 3, category_id: 2, name: "Leather Strap", material: "Leather", base_price: 20 }
  ],

  lengths: [
    // From your dump for Necklace. Add bracelet lengths if needed.
    { id: 1, category_id: 1, length_val: "16 inches", max_charms: 3, price_modifier: 0 },
    { id: 2, category_id: 1, length_val: "24 inches", max_charms: 6, price_modifier: 10 },

    // Bracelet example lengths (so you can test Bracelet too)
    { id: 3, category_id: 2, length_val: "18 cm", max_charms: 4, price_modifier: 0 },
    { id: 4, category_id: 2, length_val: "20 cm", max_charms: 6, price_modifier: 5 }
  ],

  charms: [
    { id: 1, name: "Star", price: 8 },
    { id: 2, name: "Heart", price: 10 },
    { id: 3, name: "Moon", price: 9 },
    { id: 4, name: "Initial", price: 12 }
  ],

  // compatibility: which charms can go on which chain_type
  charm_compatibility: [
    { chain_type_id: 1, charm_id: 1 },
    { chain_type_id: 1, charm_id: 2 },
    { chain_type_id: 1, charm_id: 4 },

    { chain_type_id: 2, charm_id: 1 },
    { chain_type_id: 2, charm_id: 3 },

    { chain_type_id: 3, charm_id: 2 },
    { chain_type_id: 3, charm_id: 3 }
  ]
};

// ---------- 3) On page load ----------
$(function () {
  console.log("✅ index.js running + jQuery ready");
  resetSummaryUI();
  renderBases();
  lockInitialSections();
});

// Make chain/length/charms look “locked” initially
function lockInitialSections() {
  $("#chainOptions").text("Select a base to continue");
  $("#lengthOptions").text("Select a base to continue");
  $("#charmOptions").text("Select a chain to continue");
}

// ---------- 4) Render functions ----------

function renderBases() {
  const $box = $("#baseOptions");
  $box.empty();

  mockData.categories.forEach(cat => {
    const $btn = $("<button>", {
      type: "button",
      text: cat.name,
      class: "opt-btn",
      "data-id": cat.id
    });

    $btn.on("click", function () {
      handleBaseSelect(cat.id);
      setSelectedButton($box, $btn); // visual selection
    });

    $box.append($btn);
  });
}

function renderChainsForBase(baseId) {
  const $box = $("#chainOptions");
  $box.empty();

  const chains = mockData.chain_types.filter(ch => ch.category_id === baseId);

  if (chains.length === 0) {
    $box.text("No chains available for this base (yet).");
    return;
  }

  chains.forEach(ch => {
    const $btn = $("<button>", {
      type: "button",
      text: `${ch.name} (€${ch.base_price})`,
      class: "opt-btn",
      "data-id": ch.id
    });

    $btn.on("click", function () {
      handleChainSelect(ch.id);
      setSelectedButton($box, $btn);
    });

    $box.append($btn);
  });
}

function renderLengthsForBase(baseId) {
  const $box = $("#lengthOptions");
  $box.empty();

  const lengths = mockData.lengths.filter(l => l.category_id === baseId);

  if (lengths.length === 0) {
    $box.text("No lengths available for this base (yet).");
    return;
  }

  lengths.forEach(l => {
    const label = l.price_modifier > 0
      ? `${l.length_val} (+€${l.price_modifier})`
      : `${l.length_val}`;

    const $btn = $("<button>", {
      type: "button",
      text: label,
      class: "opt-btn",
      "data-id": l.id
    });

    $btn.on("click", function () {
      handleLengthSelect(l.id);
      setSelectedButton($box, $btn);
    });

    $box.append($btn);
  });
}

function renderCharmsForChain(chainTypeId) {
  const $box = $("#charmOptions");
  $box.empty();

  // get compatible charm IDs for this chain
  const compatCharmIds = mockData.charm_compatibility
    .filter(row => row.chain_type_id === chainTypeId)
    .map(row => row.charm_id);

  const charms = mockData.charms.filter(c => compatCharmIds.includes(c.id));

  if (charms.length === 0) {
    $box.text("No compatible charms for this chain (yet).");
    return;
  }

  charms.forEach(charm => {
    const isSelected = state.selectedCharms.includes(charm.id);

    const $btn = $("<button>", {
      type: "button",
      text: `${charm.name} (€${charm.price})`,
      class: isSelected ? "opt-btn is-selected" : "opt-btn",
      "data-id": charm.id
    });

    $btn.on("click", function () {
      toggleCharm(charm.id);
      // re-render charms so selected style updates
      renderCharmsForChain(chainTypeId);
    });

    $box.append($btn);
  });

  // Show helpful info about max charms (depends on selected length)
  const max = getMaxCharms();
  if (max !== null) {
    $box.prepend(`<p style="margin-bottom:10px;color:#666;">Max charms: ${max}</p>`);
  }
}

// ---------- 5) Handlers (flow logic) ----------

function handleBaseSelect(baseId) {
  baseId = Number(baseId);

  // save base selection
  state.baseId = baseId;

  // reset dependent selections
  state.chainTypeId = null;
  state.lengthId = null;
  state.selectedCharms = [];
  state.total = 0;

  // update summary
  const baseName = findById(mockData.categories, baseId)?.name || "—";
  $("#baseResult").text(baseName);
  $("#chainResult").text("—");
  $("#lengthResult").text("—");
  $("#charmResult").text("—");
  $("#totalResult").text("€0");

  // render next options
  renderChainsForBase(baseId);
  renderLengthsForBase(baseId);

  // lock charms until chain selected
  $("#charmOptions").text("Select a chain to continue");
}

function handleChainSelect(chainTypeId) {
  chainTypeId = Number(chainTypeId);

  state.chainTypeId = chainTypeId;

  // reset things that depend on chain
  state.lengthId = null;          // optional reset: you can keep length, but safest to reset
  state.selectedCharms = [];
  state.total = 0;

  // update summary
  const chain = findById(mockData.chain_types, chainTypeId);
  $("#chainResult").text(chain ? chain.name : "—");
  $("#lengthResult").text("—");
  $("#charmResult").text("—");
  $("#totalResult").text("€0");

  // render charms for this chain
  renderCharmsForChain(chainTypeId);

  // re-render lengths too (still based on base) and clear selection highlight
  if (state.baseId !== null) {
    renderLengthsForBase(state.baseId);
  }
}

function handleLengthSelect(lengthId) {
  lengthId = Number(lengthId);
  state.lengthId = lengthId;

  const len = findById(mockData.lengths, lengthId);
  $("#lengthResult").text(len ? len.length_val : "—");

  // If user already selected too many charms for this length, trim extras
  enforceMaxCharms();

  updateSummaryCharms();
  calculateTotal();
  updateTotalUI();

  // Re-render charms so max charms rule is reflected if needed
  if (state.chainTypeId !== null) {
    renderCharmsForChain(state.chainTypeId);
  }
}

function toggleCharm(charmId) {
  charmId = Number(charmId);

  // Must have a chain selected first
  if (state.chainTypeId === null) {
    alert("Select a chain first.");
    return;
  }

  // Must respect max charms (depends on selected length)
  const max = getMaxCharms();
  const isAlreadySelected = state.selectedCharms.includes(charmId);

  if (!isAlreadySelected) {
    if (max !== null && state.selectedCharms.length >= max) {
      alert(`You can only select up to ${max} charms for this length.`);
      return;
    }
    state.selectedCharms.push(charmId);
  } else {
    state.selectedCharms = state.selectedCharms.filter(id => id !== charmId);
  }

  updateSummaryCharms();
  calculateTotal();
  updateTotalUI();
}

// ---------- 6) Helpers ----------

function resetSummaryUI() {
  $("#baseResult").text("—");
  $("#chainResult").text("—");
  $("#lengthResult").text("—");
  $("#charmResult").text("—");
  $("#totalResult").text("€0");
}

// highlight one selected button per section
function setSelectedButton($container, $btn) {
  $container.find("button").removeClass("is-selected");
  $btn.addClass("is-selected");
}

function findById(arr, id) {
  return arr.find(x => x.id === id) || null;
}

function getMaxCharms() {
  if (state.lengthId === null) return null;
  const len = findById(mockData.lengths, state.lengthId);
  return len ? len.max_charms : null;
}

function enforceMaxCharms() {
  const max = getMaxCharms();
  if (max === null) return;

  if (state.selectedCharms.length > max) {
    state.selectedCharms = state.selectedCharms.slice(0, max);
  }
}

function updateSummaryCharms() {
  if (state.selectedCharms.length === 0) {
    $("#charmResult").text("—");
    return;
  }

  const names = state.selectedCharms
    .map(id => findById(mockData.charms, id))
    .filter(Boolean)
    .map(c => c.name);

  $("#charmResult").text(names.join(", "));
}

function calculateTotal() {
  let total = 0;

  // chain base price
  if (state.chainTypeId !== null) {
    const chain = findById(mockData.chain_types, state.chainTypeId);
    if (chain) total += Number(chain.base_price);
  }

  // length modifier
  if (state.lengthId !== null) {
    const len = findById(mockData.lengths, state.lengthId);
    if (len) total += Number(len.price_modifier);
  }

  // charms sum
  state.selectedCharms.forEach(id => {
    const charm = findById(mockData.charms, id);
    if (charm) total += Number(charm.price);
  });

  state.total = total;
}

function updateTotalUI() {
  $("#totalResult").text(`€${state.total}`);
}
