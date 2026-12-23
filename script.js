
let selectedUnits = [];
// 重複メンバーの所属先を保存する
let memberAffiliations = {};
let currentMode = "";
let selectedCostume = "";
let selectedConcept = "";
let selectedClimax = "";
let selectedCharacters = [];
let selectedCustomUnitName = "";

function showMode(mode) {
  currentMode = mode;

  document.getElementById("home").classList.add("hidden");
  document.getElementById("performer").classList.remove("hidden");

  document.getElementById("message").textContent =
    mode === "random" ? "RANDOM PRODUCE" : "CUSTOM PRODUCE";
}

function selectType(type) {
  if (type === "unit") {
    showUnitSelection();
  } else if (type === "character") {
    showCharacterSelection();
  }
}

function showUnitSelection() {
  const performer = document.getElementById("performer");

  performer.innerHTML = `
    <p class="eyebrow">UNIT SELECT</p>
    <h1>ユニットを選ぼう</h1>

    <p class="description">
      最大2ユニットまで選択できます。
    </p>

    <p id="unitCount" class="unit-count">0 / 2 UNITS</p>
    <p id="memberCount" class="member-count">出演予定メンバー：0 / 10人</p>

    <div id="unitList" class="unit-list"></div>

    <div class="navigation-buttons">
      <button class="back-button" onclick="goHome()">← 戻る</button>
      <button id="nextButton" class="next-button" onclick="showAffiliationSelection()">次へ →</button>
    </div>
  `;

  renderUnits();
}

function showCharacterSelection() {
  const performer = document.getElementById("performer");

  selectedCharacters = [];

  performer.innerHTML = `
    <p class="eyebrow">CHARACTER SELECT</p>
    <h1>キャラクターを選ぼう</h1>

    <p class="description">
      好きなキャラクターを最大10人まで選択できます。
    </p>

    <div class="character-selection-summary">
      <p id="characterCount" class="member-count">
        選択したメンバー：0 / 10人
      </p>

      <div id="selectedCharacterList">
        <p class="empty-selection">まだメンバーが選択されていません。</p>
      </div>
    </div>

    <div id="characterList" class="unit-list"></div>

    <div class="navigation-buttons">
      <button class="back-button" onclick="goHome()">
        ← 戻る
      </button>

      <button class="next-button" onclick="finishCharacterSelection()">
        次へ →
      </button>
    </div>
  `;

  renderCharacters();
}

  function renderCharacters() {
  const characterList = document.getElementById("characterList");

  const excludedUnits = [
    "Double Face",
    "fine-O",
    "オルタード",
    "Adam",
    "Eve"
  ];

  const displayUnits = units.filter(
    unit => !excludedUnits.includes(unit.name)
  );

  characterList.innerHTML = displayUnits.map(unit => {
    const members = unit.members
      .map(character => {
        const index = characters.indexOf(character);

        if (index === -1) return "";

        const checked = selectedCharacters.includes(character)
          ? "checked"
          : "";

        return `
          <label class="character-option">
            <input
              type="checkbox"
              ${checked}
              onchange="toggleCharacter(${index})"
            >
            <span>${character}</span>
          </label>
        `;
      })
      .join("");

    return `
      <section class="character-unit-section">
        <h2>${unit.name}</h2>
        <div class="character-grid">
          ${members}
        </div>
      </section>
    `;
  }).join("");
}

function renderUnits() {
  const unitList = document.getElementById("unitList");

  unitList.innerHTML = units.map((unit, index) => {
    const selected = selectedUnits.includes(index);

    return `
      <div
        class="unit-card ${selected ? "selected" : ""}"
        onclick="toggleUnit(${index})"
      >
        <div class="unit-heading">
          <h2>${unit.name}</h2>
          <span>${selected ? "SELECTED" : "SELECT"}</span>
        </div>

        <div class="member-list">
          ${unit.members.map(member => `
            <span class="member-name">${member}</span>
          `).join("")}
        </div>

        <p class="member-count">
          ${unit.members.length} MEMBERS
        </p>
      </div>
    `;
  }).join("");

  document.getElementById("unitCount").textContent =
    `${selectedUnits.length} / 2 UNITS`;

  const selectedMembers = [
    ...new Set(
      selectedUnits.flatMap(index => units[index].members)
    )
  ];

  document.getElementById("memberCount").textContent =
    `出演予定メンバー：${selectedMembers.length} / 10人`;

}


function toggleUnit(index) {
  if (selectedUnits.includes(index)) {
    selectedUnits = selectedUnits.filter(item => item !== index);
  } else {
    if (selectedUnits.length >= 2) {
      alert("ユニットは2組まで選択できます。");
      return;
    }

    // 選択後のメンバーを確認する
    const newSelectedUnits = [...selectedUnits, index];

    const newMembers = [
      ...new Set(
        newSelectedUnits.flatMap(i => units[i].members)
      )
    ];

    // 10人を超える場合は選択させない
    if (newMembers.length > 10) {
      alert("出演メンバーは最大10人までです。この組み合わせは選択できません。");
      return;
    }

    selectedUnits.push(index);
  }

  renderUnits();
}


function goHome() {
  location.reload();
}
function findDuplicateMembers() {
  const memberUnits = {};

  selectedUnits.forEach(index => {
    const unit = units[index];

    unit.members.forEach(member => {
      if (!memberUnits[member]) {
        memberUnits[member] = [];
      }

      memberUnits[member].push(unit.name);
    });
  });

  return Object.entries(memberUnits)
    .filter(([member, unitNames]) => unitNames.length >= 2);
}

function showAffiliationSelection() {
  const duplicates = findDuplicateMembers();
  const performer = document.getElementById("performer");

  if (duplicates.length === 0) {
    showProductionSetup();
    return;
  }

  performer.innerHTML = `
    <p class="eyebrow">AFFILIATION SELECT</p>
    <h1>所属ユニットを選ぼう</h1>

    <p class="description">
      重複しているメンバーの所属先を選択してください。
    </p>

    <div id="affiliationList"></div>

    <p id="affiliationStatus">
      所属先の決定：0 / ${duplicates.length}人
    </p>

    <div class="navigation-buttons">
      <button class="back-button" onclick="showUnitSelection()">
        ← 戻る
      </button>

      <button
        id="affiliationNextButton"
        class="next-button"
        onclick="finishAffiliationSelection()"
        disabled
      >
        次へ →
      </button>
    </div>
  `;

  const affiliationList = document.getElementById("affiliationList");

  affiliationList.innerHTML = duplicates.map(([member, unitNames]) => `
    <div class="unit-card">
      <h2>${member}</h2>

      ${unitNames.map(unitName => `
        <label>
          <input
            type="radio"
            name="affiliation-${member}"
            value="${unitName}"
            onchange="selectAffiliation('${member}', '${unitName}')"
          >
          ${unitName}
        </label>
      `).join("")}
    </div>
  `).join("");
}

function selectAffiliation(member, unitName) {
  // 選択した所属先を保存
  memberAffiliations[member] = unitName;

  // 重複メンバーの一覧を取得
  const duplicates = findDuplicateMembers();

  // 所属先を決めた人数を数える
  const selectedCount = duplicates.filter(([name]) =>
    memberAffiliations[name]
  ).length;

  // カウントを画面に反映
  document.getElementById("affiliationStatus").textContent =
    `所属先の決定：${selectedCount} / ${duplicates.length}人`;

  // 全員の所属先が決まったら次へボタンを有効にする
  document.getElementById("affiliationNextButton").disabled =
    selectedCount !== duplicates.length;
}

console.log("MV FANTASIA 読み込み成功！");


function finishAffiliationSelection() {
  const duplicates = findDuplicateMembers();

  const allSelected = duplicates.every(([member]) =>
    memberAffiliations[member]
  );

  if (!allSelected) {
    alert("すべてのメンバーの所属先を選択してください。");
    return;
  }

  showProductionSetup();
}

function showProductionSetup() {
  const performer = document.getElementById("performer");

  const selectedMembers = [
    ...new Set(
      selectedUnits.flatMap(index => units[index].members)
    )
  ];

  const memberList = selectedMembers.map(member => {
    const assignedUnit =
      memberAffiliations[member] ||
      selectedUnits
        .map(index => units[index])
        .find(unit => unit.members.includes(member))?.name;

    return `
      <div class="unit-card">
        <h2>${member}</h2>
        <p>所属：${assignedUnit}</p>
      </div>
    `;
  }).join("");

  performer.innerHTML = `
    <p class="eyebrow">MV PRODUCE</p>

    <h1>出演メンバー決定！</h1>

    <p class="description">
      今回のMVに出演するメンバーはこちら！
    </p>

    <p class="member-count">
      出演予定メンバー：${selectedMembers.length} / 10人
    </p>

    <div id="finalMemberList">
      ${memberList}
    </div>

    <button class="back-button" onclick="showUnitSelection()">
  ← ユニット選択に戻る
</button>

<button class="next-button" onclick="showConceptSetup()">
  コンセプトを決める →
</button>
  `;
}

function showConceptSetup() {
  const performer = document.getElementById("performer");

  let selectedConcept = "";

  if (currentMode === "random") {
    selectedConcept =
      concepts[Math.floor(Math.random() * concepts.length)];

    showNextProductionStep(selectedConcept);
    return;
  }

  performer.innerHTML = `
    <p class="eyebrow">CONCEPT SELECT</p>

    <h1>MVのコンセプトを決めよう</h1>

    <p class="description">
      今回のMVの世界観を選んでください。
    </p>

    <div class="unit-card">
      <label>
        <input
          type="radio"
          name="conceptType"
          value="list"
          checked
          onchange="changeConceptType()"
        >
        候補から選ぶ
      </label>

      <label>
        <input
          type="radio"
          name="conceptType"
          value="custom"
          onchange="changeConceptType()"
        >
        自由入力する
      </label>
    </div>

    <div id="conceptList" class="concept-list">
      ${concepts.map(concept => `
        <label class="concept-option">
          <input
            type="radio"
            name="concept"
            value="${concept}"
          >
          ${concept}
        </label>
      `).join("")}
    </div>

    <div id="customConceptArea" style="display:none;">
      <input
        type="text"
        id="customConcept"
        placeholder="自由にコンセプトを入力"
        maxlength="50"
      >
    </div>

    <div class="navigation-buttons">
      <button class="back-button" onclick="showProductionSetup()">
        ← 戻る
      </button>

      <button class="next-button" onclick="confirmConcept()">
        次へ →
      </button>
    </div>
  `;
}

function confirmConcept() {
  const type = document.querySelector(
    'input[name="conceptType"]:checked'
  ).value;

  let concept = "";

  if (type === "list") {
    const selected = document.querySelector(
      'input[name="concept"]:checked'
    );

    if (!selected) {
      alert("コンセプトを選択してください！");
      return;
    }

    concept = selected.value;

  } else {
    concept = document.getElementById("customConcept").value.trim();

    if (!concept) {
      alert("コンセプトを入力してください！");
      return;
    }
  }

  showNextProductionStep(concept);
}

function showNextProductionStep(concept) {
  selectedConcept = concept;
  const performer = document.getElementById("performer");

  performer.innerHTML = `
    <p class="eyebrow">CONCEPT COMPLETE</p>

    <h1>コンセプト決定！</h1>

    <div class="unit-card">
      <h2>${concept}</h2>
    </div>

    <p class="description">
      次は衣装を決めていこう！
    </p>

    <div class="navigation-buttons">
      <button
        class="back-button"
        onclick="showConceptSetup()"
      >
        ${currentMode === "random" ? "↻ 決め直す" : "← コンセプトを選び直す"}
      </button>

      <button
        class="next-button"
        onclick="showCostumeSetup()"
      >
        衣装を決める →
      </button>
    </div>
  `;
}

function showCostumeSetup() {
  const performer = document.getElementById("performer");

  if (currentMode === "random") {
    const selectedCostume =
      costumes[Math.floor(Math.random() * costumes.length)];

    showCostumeResult(selectedCostume);
    return;
  }

  performer.innerHTML = `
    <p class="eyebrow">COSTUME SELECT</p>

    <h1>衣装を決めよう</h1>

    <p class="description">
      MVで着用する衣装のイメージを選んでください。
    </p>

    <div class="unit-card">
      <label>
        <input
          type="radio"
          name="costumeType"
          value="list"
          checked
          onchange="changeCostumeType()"
        >
        候補から選ぶ
      </label>

      <label>
        <input
          type="radio"
          name="costumeType"
          value="custom"
          onchange="changeCostumeType()"
        >
        自由入力する
      </label>
    </div>

    <div id="costumeList" class="concept-list">
      ${costumes.map(costume => `
        <label class="concept-option">
          <input
            type="radio"
            name="costume"
            value="${costume}"
          >
          ${costume}
        </label>
      `).join("")}
    </div>

    <div id="customCostumeArea" style="display:none;">
      <input
        type="text"
        id="customCostume"
        placeholder="好きな衣装を入力"
        maxlength="100"
      >
    </div>

    <div class="navigation-buttons">
      <button class="back-button" onclick="showConceptSetup()">
        ← コンセプトに戻る
      </button>

      <button class="next-button" onclick="confirmCostume()">
        次へ →
      </button>
    </div>
  `;
}

function confirmCostume() {
  const type = document.querySelector(
    'input[name="costumeType"]:checked'
  ).value;

  let costume = "";

  if (type === "list") {
    const selected = document.querySelector(
      'input[name="costume"]:checked'
    );

    if (!selected) {
      alert("衣装を選択してください！");
      return;
    }

    costume = selected.value;

  } else {
    costume = document.getElementById("customCostume").value.trim();

    if (!costume) {
      alert("衣装を入力してください！");
      return;
    }
  }

  showCostumeResult(costume);
}

function showCostumeResult(costume) {
  const performer = document.getElementById("performer");

  selectedCostume = costume;

  performer.innerHTML = `
    <p class="eyebrow">COSTUME COMPLETE</p>

    <h1>衣装決定！</h1>

    <div class="unit-card">
      <h2>${costume}</h2>
    </div>

    <p class="description">
      次はステージの世界観を決めよう！
    </p>

    <div class="navigation-buttons">
      <button
        class="back-button"
        onclick="showCostumeSetup()"
      >
        ${currentMode === "random" ? "↻ 衣装を決め直す" : "← 衣装を選び直す"}
      </button>

      <button
        class="back-button"
        onclick="showConceptSetup()"
      >
        ← コンセプトに戻る
      </button>

      <button
        class="next-button"
        onclick="showStageSetup()"
      >
        ステージを決める →
      </button>
    </div>
  `;
}

function showStageSetup() {
  const performer = document.getElementById("performer");

  if (currentMode === "random") {
    const selectedStage =
      stages[Math.floor(Math.random() * stages.length)];

    showStageResult(selectedStage);
    return;
  }

  performer.innerHTML = `
    <p class="eyebrow">STAGE SELECT</p>

    <h1>ステージを決めよう</h1>

    <p class="description">
      MVの舞台となる場所を選んでください。
    </p>

    <div class="selection-type">
      <label>
        <input
          type="radio"
          name="stageType"
          value="list"
          checked
          onchange="changeStageType()"
        >
        候補から選ぶ
      </label>

      <label>
        <input
          type="radio"
          name="stageType"
          value="custom"
          onchange="changeStageType()"
        >
        自由入力する
      </label>
    </div>

    <div id="stageList" class="concept-list"></div>

    <div id="customStageArea" style="display: none;">
      <input
        type="text"
        id="customStage"
        placeholder="好きなステージを入力してください"
      >
    </div>

    <div class="navigation-buttons">
      <button class="back-button" onclick="showCostumeResult(selectedCostume)">
        ← 衣装に戻る
      </button>

      <button class="next-button" onclick="confirmStage()">
        次へ →
      </button>
    </div>
  `;

  document.getElementById("stageList").innerHTML =
    stages.map(stage => `
      <label class="concept-option">
        <input
          type="radio"
          name="stage"
          value="${stage}"
        >
        ${stage}
      </label>
    `).join("");
}

function confirmStage() {
  const customArea = document.getElementById("customStageArea");

  let stage = "";

  if (customArea.style.display !== "none") {
    stage = document.getElementById("customStage").value.trim();

    if (!stage) {
      alert("ステージを入力してください！");
      return;
    }
  } else {
    const selected = document.querySelector(
      'input[name="stage"]:checked'
    );

    if (!selected) {
      alert("ステージを選択してください！");
      return;
    }

    stage = selected.value;
  }

  selectedStage = stage;
  showStageResult(selectedStage);
}

function showStageResult(stage) {
  const performer = document.getElementById("performer");

  selectedStage = stage;

  performer.innerHTML = `
    <p class="eyebrow">STAGE COMPLETE</p>

    <h1>ステージ決定！</h1>

    <div class="unit-card">
      <h2>${stage}</h2>
    </div>

    <p class="description">
      次はステージを彩る照明を決めよう！
    </p>

    <div class="navigation-buttons">
      <button
        class="back-button"
        onclick="showStageSetup()"
      >
        ${currentMode === "random" ? "↻ ステージを決め直す" : "← ステージを選び直す"}
      </button>

      <button
        class="back-button"
        onclick="showCostumeResult(selectedCostume)"
      >
        ← 衣装に戻る
      </button>

      <button
        class="next-button"
        onclick="showLightingSetup()"
      >
        照明を決める →
      </button>
    </div>
  `;
}

function showLightingSetup() {
  const performer = document.getElementById("performer");

  if (currentMode === "random") {
    const selectedLighting =
      lightings[Math.floor(Math.random() * lightings.length)];

    showLightingResult(selectedLighting);
    return;
  }

  performer.innerHTML = `
    <p class="eyebrow">LIGHTING SELECT</p>

    <h1>照明を決めよう</h1>

    <p class="description">
      MVを彩る光の演出を選んでください。
    </p>

    <div class="selection-type">
      <label>
        <input
          type="radio"
          name="lightingType"
          value="list"
          checked
          onchange="changeLightingType()"
        >
        候補から選ぶ
      </label>

      <label>
        <input
          type="radio"
          name="lightingType"
          value="custom"
          onchange="changeLightingType()"
        >
        自由入力する
      </label>
    </div>

    <div id="lightingList" class="concept-list"></div>

    <div id="customLightingArea" style="display: none;">
      <input
        type="text"
        id="customLighting"
        placeholder="好きな照明を入力してください"
      >
    </div>

    <div class="navigation-buttons">
      <button
        class="back-button"
        onclick="showStageResult(selectedStage)"
      >
        ← ステージに戻る
      </button>

      <button
        class="next-button"
        onclick="confirmLighting()"
      >
        次へ →
      </button>
    </div>
  `;

  document.getElementById("lightingList").innerHTML =
    lightings.map(lighting => `
      <label class="concept-option">
        <input
          type="radio"
          name="lighting"
          value="${lighting}"
        >
        ${lighting}
      </label>
    `).join("");
}
function confirmLighting() {
  const type = document.querySelector(
    'input[name="lightingType"]:checked'
  ).value;

  let lighting = "";

  if (type === "list") {
    const selected = document.querySelector(
      'input[name="lighting"]:checked'
    );

    if (!selected) {
      alert("照明を選択してください！");
      return;
    }

    lighting = selected.value;

  } else {
    lighting = document.getElementById("customLighting").value.trim();

    if (!lighting) {
      alert("照明を入力してください！");
      return;
    }
  }

  selectedLighting = lighting;
  showLightingResult(selectedLighting);
}

function showLightingResult(lighting) {
  const performer = document.getElementById("performer");

  selectedLighting = lighting;

  performer.innerHTML = `
    <p class="eyebrow">LIGHTING COMPLETE</p>

    <h1>照明決定！</h1>

    <div class="unit-card">
      <h2>${lighting}</h2>
    </div>

    <p class="description">
      次はMVをさらに盛り上げる演出を決めよう！
    </p>

    <div class="navigation-buttons">
      <button
        class="back-button"
        onclick="showLightingSetup()"
      >
        ${currentMode === "random" ? "↻ 照明を決め直す" : "← 照明を選び直す"}
      </button>

      <button
        class="back-button"
        onclick="showStageResult(selectedStage)"
      >
        ← ステージに戻る
      </button>

      <button
        class="next-button"
        onclick="showEffectSetup()"
      >
        演出を決める →
      </button>
    </div>
  `;
}

function showEffectSetup() {
  const performer = document.getElementById("performer");

  if (currentMode === "random") {
    const selectedEffect =
      effects[Math.floor(Math.random() * effects.length)];

    showEffectResult(selectedEffect);
    return;
  }

  performer.innerHTML = `
    <p class="eyebrow">EFFECT SELECT</p>

    <h1>演出を決めよう</h1>

    <p class="description">
      MVを彩る演出やエフェクトを選んでください。
    </p>

    <div class="selection-type">
      <label>
        <input
          type="radio"
          name="effectType"
          value="list"
          checked
          onchange="changeEffectType()"
        >
        候補から選ぶ
      </label>

      <label>
        <input
          type="radio"
          name="effectType"
          value="custom"
          onchange="changeEffectType()"
        >
        自由入力する
      </label>
    </div>

    <div id="effectList" class="concept-list"></div>

    <div id="customEffectArea" style="display: none;">
      <input
        type="text"
        id="customEffect"
        placeholder="好きな演出やエフェクトを入力してください"
      >
    </div>

    <div class="navigation-buttons">
      <button
        class="back-button"
        onclick="showLightingResult(selectedLighting)"
      >
        ← 照明に戻る
      </button>

      <button
        class="next-button"
        onclick="confirmEffect()"
      >
        次へ →
      </button>
    </div>
  `;

  document.getElementById("effectList").innerHTML =
    effects.map(effect => `
      <label class="concept-option">
        <input
          type="radio"
          name="effect"
          value="${effect}"
        >
        ${effect}
      </label>
    `).join("");
}

let selectedEffect = "";

function confirmEffect() {
  const type = document.querySelector(
    'input[name="effectType"]:checked'
  ).value;

  let effect = "";

  if (type === "list") {
    const selected = document.querySelector(
      'input[name="effect"]:checked'
    );

    if (!selected) {
      alert("演出を選択してください！");
      return;
    }

    effect = selected.value;

  } else {
    effect = document.getElementById("customEffect").value.trim();

    if (!effect) {
      alert("演出を入力してください！");
      return;
    }
  }

  selectedEffect = effect;
  showEffectResult(selectedEffect);
}

function showEffectResult(effect) {
  const performer = document.getElementById("performer");

  selectedEffect = effect;

  performer.innerHTML = `
    <p class="eyebrow">EFFECT COMPLETE</p>

    <h1>演出決定！</h1>

    <div class="unit-card">
      <h2>${effect}</h2>
    </div>

    <p class="description">
      最後に、MVのクライマックスを飾る演出を決めよう！
    </p>

    <div class="navigation-buttons">
      <button
        class="back-button"
        onclick="showEffectSetup()"
      >
        ${currentMode === "random" ? "↻ 演出を決め直す" : "← 演出を選び直す"}
      </button>

      <button
        class="back-button"
        onclick="showLightingResult(selectedLighting)"
      >
        ← 照明に戻る
      </button>

      <button
        class="next-button"
        onclick="showClimaxResult()"
      >
        クライマックスへ →
      </button>
    </div>
  `;
}

function showClimaxResult() {
  const performer = document.getElementById("performer");

  selectedClimax =
    climaxEffects[
      Math.floor(Math.random() * climaxEffects.length)
    ];

  performer.innerHTML = `
    <p class="eyebrow">CLIMAX COMPLETE</p>

    <h1>クライマックス演出決定！</h1>

    <div class="unit-card">
      <h2>${selectedClimax}</h2>
    </div>

    <p class="description">
      これでMVのすべての演出が決定したよ！
    </p>

    <div class="navigation-buttons">
      <button
        class="back-button"
        onclick="showEffectResult(selectedEffect)"
      >
        ← 通常演出に戻る
      </button>

      <button
        class="back-button"
        onclick="showClimaxResult()"
      >
        ↻ 引き直す
      </button>

      <button
        class="next-button"
        onclick="showFinalResult()"
      >
        MV企画を完成させる！
      </button>
    </div>
  `;
}


function showFinalResult() {
  const performer = document.getElementById("performer");

  let selectedMembers = [];
  let selectedUnitNames = [];

  if (selectedCharacters.length > 0) {
    selectedMembers = [...selectedCharacters];
  } else {
    selectedMembers = [
      ...new Set(
        selectedUnits.flatMap(index => units[index].members)
      )
    ];

    selectedUnitNames = selectedUnits.map(
      index => units[index].name
    );
  }

  const memberList = selectedMembers.map(member => {
    if (selectedCharacters.length > 0) {
      return `<p>${member}</p>`;
    }

    const assignedUnit =
      memberAffiliations[member] ||
      selectedUnits
        .map(index => units[index])
        .find(unit => unit.members.includes(member))?.name;

    return `<p>${member}（${assignedUnit}）</p>`;
  }).join("");

  const unitDisplay = selectedCharacters.length > 0
    ? (selectedCustomUnitName || "CUSTOM MEMBERS")
    : selectedUnitNames.join(" ＆ ");

  performer.innerHTML = `
    <p class="eyebrow">MV FANTASIA</p>

    <h1>MV PRODUCE COMPLETE！</h1>

    <p class="description">
      あなたのMV企画が完成しました！
    </p>

    <div id="shareCard" class="share-card">
      <p class="share-logo">MV FANTASIA</p>
      <p class="share-subtitle">MY ORIGINAL MV PROJECT</p>

      <h1>${selectedConcept}</h1>

      <div class="share-divider"></div>

      <p>UNIT</p>
      <h2>${unitDisplay}</h2>

      <p>MEMBERS</p>
      <div class="share-members">${memberList}</div>

      <div class="share-divider"></div>

      <div class="share-production-grid">

        <div class="share-item">
          <p>COSTUME</p>
          <h2>${selectedCostume}</h2>
        </div>

        <div class="share-item">
          <p>STAGE</p>
          <h2>${selectedStage}</h2>
        </div>

        <div class="share-item">
          <p>LIGHTING</p>
          <h2>${selectedLighting}</h2>
        </div>

        <div class="share-item">
          <p>EFFECT</p>
          <h2>${selectedEffect}</h2>
        </div>

        <div class="share-item share-climax">
          <p>CLIMAX</p>
          <h2>${selectedClimax}</h2>
        </div>

      </div>

      <p class="share-footer">UNOFFICIAL FAN PROJECT</p>
    </div>

    <div class="navigation-buttons">
      <button class="next-button" onclick="downloadShareCard()">
        画像を保存する
      </button>

      <button class="back-button" onclick="location.reload()">
        最初から作り直す
      </button>
    </div>
  `;
}


function downloadShareCard() {
  const shareCard = document.getElementById("shareCard");

  html2canvas(shareCard, {
    backgroundColor: null,
    scale: 2
  }).then(canvas => {
    const link = document.createElement("a");

    link.download = "MV-FANTASIA.png";
    link.href = canvas.toDataURL("image/png");

    link.click();
  });
}

function toggleCharacter(index) {
  const character = characters[index];

  if (selectedCharacters.includes(character)) {
    selectedCharacters = selectedCharacters.filter(
      name => name !== character
    );
  } else {
    if (selectedCharacters.length >= 10) {
      alert("キャラクターは最大10人までです！");
      renderCharacters();
      return;
    }

    selectedCharacters.push(character);
  }

  // 選択人数を更新
  document.getElementById("characterCount").textContent =
    `選択したメンバー：${selectedCharacters.length} / 10人`;

  // 選択済みメンバーを表示
  renderSelectedCharacters();
}
function renderSelectedCharacters() {
  const selectedList = document.getElementById(
    "selectedCharacterList"
  );

  if (selectedCharacters.length === 0) {
    selectedList.innerHTML = `
      <p class="empty-selection">
        まだメンバーが選択されていません。
      </p>
    `;
    return;
  }

  selectedList.innerHTML = `
    <div class="selected-character-grid">
      ${selectedCharacters.map(character => `
        <div class="selected-character">
          <span>${character}</span>
          <button
            onclick="removeSelectedCharacter('${character}')"
            title="選択解除"
          >×</button>
        </div>
      `).join("")}
    </div>
  `;
}
function removeSelectedCharacter(character) {
  selectedCharacters = selectedCharacters.filter(
    name => name !== character
  );

  document.getElementById("characterCount").textContent =
    `選択したメンバー：${selectedCharacters.length} / 10人`;

  renderSelectedCharacters();
  renderCharacters();
}

function finishCharacterSelection() {
  if (selectedCharacters.length === 0) {
    alert("キャラクターを1人以上選択してください！");
    return;
  }

  showCharacterProductionSetup();
}

function showCharacterProductionSetup() {
  const performer = document.getElementById("performer");

  const memberList = selectedCharacters.map(character => `
    <div class="unit-card">
      <h2>${character}</h2>
    </div>
  `).join("");

  performer.innerHTML = `
    <p class="eyebrow">MV PRODUCE</p>

    <h1>出演メンバー決定！</h1>

    <p class="description">
      今回のMVに出演するメンバーはこちら！
    </p>

    <p class="member-count">
      出演予定メンバー：${selectedCharacters.length} / 10人
    </p>
    <div class="unit-card">
  <h2>ユニット名（任意）</h2>
  <input
    type="text"
    id="customUnitName"
    placeholder="好きなユニット名を入力"
    maxlength="30"
  >
</div>

    <div id="finalMemberList">
      ${memberList}
    </div>

    <div class="navigation-buttons">
      <button class="back-button" onclick="showCharacterSelection()">
        ← キャラクター選択に戻る
      </button>

      <button class="next-button" onclick="saveCustomUnitName()">
  コンセプトを決める →
</button>
    </div>
  `;
}

function saveCustomUnitName() {
  const input = document.getElementById("customUnitName");

  selectedCustomUnitName = input
    ? input.value.trim()
    : "";

  showConceptSetup();
}

function changeConceptType() {
  const type = document.querySelector(
    'input[name="conceptType"]:checked'
  ).value;

  document.getElementById("conceptList").style.display =
    type === "list" ? "block" : "none";

  document.getElementById("customConceptArea").style.display =
    type === "custom" ? "block" : "none";
}

function changeCostumeType() {
  const type = document.querySelector(
    'input[name="costumeType"]:checked'
  ).value;

  document.getElementById("costumeList").style.display =
    type === "list" ? "block" : "none";

  document.getElementById("customCostumeArea").style.display =
    type === "custom" ? "block" : "none";
}
function changeStageType() {
  const type = document.querySelector(
    'input[name="stageType"]:checked'
  ).value;

  document.getElementById("stageList").style.display =
    type === "list" ? "block" : "none";

  document.getElementById("customStageArea").style.display =
    type === "custom" ? "block" : "none";
}
function changeLightingType() {
  const type = document.querySelector(
    'input[name="lightingType"]:checked'
  ).value;

  document.getElementById("lightingList").style.display =
    type === "list" ? "block" : "none";

  document.getElementById("customLightingArea").style.display =
    type === "custom" ? "block" : "none";
}
function changeEffectType() {
  const type = document.querySelector(
    'input[name="effectType"]:checked'
  ).value;

  document.getElementById("effectList").style.display =
    type === "list" ? "block" : "none";

  document.getElementById("customEffectArea").style.display =
    type === "custom" ? "block" : "none";
}