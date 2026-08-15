/**
 * SWADE Skill Specializations Module
 * Implements the optional Skill Specialization rule from SWADE, allowing GMs to break down
 * broad skills (like "Fighting") into specialized versions (like "Short Blades", "Long Blades").
 * 
 * Preserves SWADE native ApplicationV2 attributes so Context Menu and Sheet Actions work natively.
 * Compatible with Better Rolls 2 and works standalone via native Foundry rolling API.
 * 
 * @module swade-skill-specializations
 * @version 0.1.0
 */

const MODULE_ID = "swade-skill-specializations";
const FLAG_SCOPE = MODULE_ID;

// Flags used to track skill specialization relationships
const FLAGS = {
    IS_PARENT: "isParent",           // Boolean: skill is a parent/broad skill
    IS_SPECIALIZED: "isSpecialized", // Boolean: skill is a specialization
    PARENT_ID: "parentId"            // String: ID of parent skill
};

/**
 * Module initialization
 * @hook init
 */
Hooks.once("init", () => {
    console.log(`${MODULE_ID} | Initializing SWADE Skill Specializations module...`);
});

/**
 * Preserve scroll position on sheet re-render
 * @hook preRenderApplicationV2
 * Stores scroll position before render to restore it after
 */
Hooks.on("preRenderApplicationV2", (app) => {
    if (app.document?.documentName !== "Actor") return;
    const html = app.element;
    if (!html) return;

    const scrollable = html.querySelector(".sheet-body.scrollable.active, .sheet-body");
    if (scrollable) {
        app._swadeSpecScroll = scrollable.scrollTop;
    }
});

/**
 * Main rendering hook for injecting UI and managing skill nesting
 * @hook renderApplicationV2
 */
Hooks.on("renderApplicationV2", (app, html) => {
    const doc = app.document;
    const root = html instanceof HTMLElement ? html : html[0];

    if (doc?.documentName === "Item") {
        injectItemUI(doc, root);
    } else if (doc?.documentName === "Actor") {
        requestAnimationFrame(() => {
            handleActorUI(app, root);

            // Restore scroll position
            if (app._swadeSpecScroll !== undefined) {
                const scrollable = root.querySelector(".sheet-body.scrollable.active, .sheet-body");
                if (scrollable) {
                    scrollable.scrollTop = app._swadeSpecScroll;
                }
            }
        });
    }
});

/**
 * Injects specialization UI controls into skill item sheets
 * Adds toggles for marking skills as parent/specialized and parent selection dropdown
 * 
 * @function injectItemUI
 * @param {Item} item - The skill item being rendered
 * @param {HTMLElement} element - The item sheet DOM element
 */
function injectItemUI(item, element) {
    // Only apply to skill items
    if (item.type !== "skill") return;
    
    // Prevent duplicate injection
    if (element.querySelector(".swade-skill-specializations-settings")) return;

    const isParent = !!item.getFlag(FLAG_SCOPE, FLAGS.IS_PARENT);
    const isSpecialized = !!item.getFlag(FLAG_SCOPE, FLAGS.IS_SPECIALIZED);
    const parentId = item.getFlag(FLAG_SCOPE, FLAGS.PARENT_ID) || "";

    // Build parent skill options - only show other skills marked as parents
    let parentOptions = `<option value="">-- ${game.i18n.localize("SWADESS.SETTINGS.SELECT_PARENT")} --</option>`;
    if (item.actor) {
        item.actor.items
            .filter((i) => i.type === "skill" && i.getFlag(FLAG_SCOPE, FLAGS.IS_PARENT) && i.id !== item.id)
            .forEach((p) => {
                parentOptions += `<option value="${p.id}" ${parentId === p.id ? "selected" : ""}>${p.name}</option>`;
            });
    }

    // Create settings container
    const div = document.createElement("div");
    div.classList.add("swade-skill-specializations-settings");

    div.innerHTML = `
    <h4 class="form-header">${game.i18n.localize("SWADESS.SETTINGS.HEADER")}</h4>
    <div class="form-group">
      <label>${game.i18n.localize("SWADESS.SETTINGS.IS_PARENT")}</label>
      <input type="checkbox" name="flags.${FLAG_SCOPE}.${FLAGS.IS_PARENT}" ${isParent ? "checked" : ""}>
    </div>
    <div class="form-group">
      <label>${game.i18n.localize("SWADESS.SETTINGS.IS_SPECIALIZED")}</label>
      <input type="checkbox" name="flags.${FLAG_SCOPE}.${FLAGS.IS_SPECIALIZED}" ${isSpecialized ? "checked" : ""}>
    </div>
    <div class="form-group parent-select-option" style="${isSpecialized && item.actor ? "" : "display:none;"}">
      <label>${game.i18n.localize("SWADESS.SETTINGS.BELONGS_TO_PARENT")}</label>
      <select name="flags.${FLAG_SCOPE}.${FLAGS.PARENT_ID}">${parentOptions}</select>
    </div>
  `;

    // Append to appropriate form section
    const target =
        element.querySelector(".sheet-body") ||
        element.querySelector('section[data-tab*="description"]') ||
        element.querySelector("form");

    if (target) target.appendChild(div);

    // Handle dynamic show/hide of parent selector when specialized checkbox changes
    const specCheckbox = div.querySelector(`input[name="flags.${FLAG_SCOPE}.${FLAGS.IS_SPECIALIZED}"]`);
    if (specCheckbox) {
        specCheckbox.addEventListener("change", (e) => {
            const parentOptionDiv = div.querySelector(".parent-select-option");
            if (parentOptionDiv && item.actor) {
                parentOptionDiv.style.display = e.target.checked ? "flex" : "none";
            }
        });
    }
}

/**
 * Handles actor sheet skill rendering and structural nesting
 * Moves specialized skills to appear under their parent skills for better organization
 * Preserves all SWADE native attributes for proper event delegation
 * 
 * @function handleActorUI
 * @param {Application} app - The ApplicationV2 instance
 * @param {HTMLElement} element - The actor sheet DOM element
 */
function handleActorUI(app, element) {
    const actor = app.document;
    const $html = $(element);

    const itemElements = $html.find("[data-item-id]");

    itemElements.each((i, el) => {
        const itemId = el.dataset.itemId;
        const item = actor.items.get(itemId);
        if (!item || item.type !== "skill") return;

        const isSpecialized = !!item.getFlag(FLAG_SCOPE, FLAGS.IS_SPECIALIZED);
        const pId = item.getFlag(FLAG_SCOPE, FLAGS.PARENT_ID);

        if (isSpecialized && pId) {
            // Find top-most <li> container for both child and parent skills
            const childLi = $(el).closest("li");
            const parentTarget = $html.find(`[data-item-id="${pId}"]`).first();
            const parentLi = parentTarget.closest("li");

            if (parentLi.length && childLi.length) {
                // Move child skill container immediately after parent in DOM
                // This creates visual nesting without breaking SWADE's event delegation
                childLi.insertAfter(parentLi);

                // Preserve SWADE's native attributes for context menus and sheet actions
                childLi.addClass("swade-skill-specializations-child");
                childLi.attr("data-document-class", "Item");
                childLi.attr("data-item-id", itemId);

                // Also tag the inner summary element
                $(el).addClass("swade-skill-specializations-child");
            }
        }
    });
}

/**
 * Handles drag & drop interactions on actor sheets
 * Allows GMs to quickly auto-parent skills by dropping them onto parent skills
 * 
 * @hook dropActorSheetData
 * @param {Actor} actor - The actor receiving the drop
 * @param {ActorSheet} sheet - The actor sheet
 * @param {Object} data - The drop data containing item UUID
 * @returns {boolean} Whether the default drop handler should proceed
 */
Hooks.on("dropActorSheetData", async (actor, sheet, data) => {
    // Only handle item drops
    if (data.type !== "Item" || !data.uuid) return true;

    const droppedItem = fromUuidSync(data.uuid);
    
    // Verify the item exists, is a skill, and belongs to the actor
    if (!droppedItem || droppedItem.type !== "skill" || droppedItem.parent?.id !== actor.id) {
        return true;
    }

    const ev = window.event;
    if (!ev) return true;

    // Find what skill was dropped onto
    const targetEl = document.elementFromPoint(ev.clientX, ev.clientY);
    const targetRow = targetEl?.closest("[data-item-id]");

    if (targetRow) {
        const targetId = targetRow.dataset.itemId;
        const targetItem = actor.items.get(targetId);

        // Only auto-parent if target is a parent skill and not the same skill
        if (
            targetItem &&
            targetItem.type === "skill" &&
            targetItem.getFlag(FLAG_SCOPE, FLAGS.IS_PARENT) &&
            droppedItem.id !== targetId
        ) {
            if (typeof ev.preventDefault === "function") ev.preventDefault();
            if (typeof ev.stopPropagation === "function") ev.stopPropagation();

            // Auto-set the dropped skill as specialized with the target as parent
            await droppedItem.update({
                [`flags.${FLAG_SCOPE}.${FLAGS.IS_SPECIALIZED}`]: true,
                [`flags.${FLAG_SCOPE}.${FLAGS.PARENT_ID}`]: targetId
            });

            sheet.render(true);
            return false; // Prevent default drop behavior
        }
    }

    return true; // Allow default drop behavior
});