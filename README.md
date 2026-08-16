# SWADE Skill Specializations

A Foundry VTT module that implements the optional **Skill Specialization** rule from Savage Worlds Adventure Edition (SWADE), allowing GMs to break down broad skills into specialized versions for more intricate and expansive skill lists.

## Features

- **Flexible Skill Configuration**: Mark any skill as a parent skill or specialization
- **Native Skill Nesting**: Specialized skills automatically nest under parent skills on actor sheets for clean organization
- **GM-Controlled**: GMs decide which skills use specialization - not all-or-nothing
- **Intuitive UI**: Toggle specialization settings directly in skill item sheets
- **Better Rolls 2 Compatible**: Works seamlessly with Better Rolls 2 via native Foundry rolling API
- **Standalone Support**: Functions perfectly without Better Rolls 2 using standard Foundry dice rolling

## Installation

### Method 1: Foundry Package Manager
Search for **"SWADE Skill Specializations"** in the module browser and install directly.

### Method 2: Manual Installation
Copy the module folder to `{Foundry Data}/modules/` or install via manifest URL:
```
https://github.com/BullyxBully/swade-skill-specializations/releases/download/v1.0.1/module.json
```

## Usage

### For Game Masters

#### Setting Up Specializations

1. **Mark Parent Skills**
   - Open a skill (e.g., "Fighting")
   - Go to Tweaks
   - Check "Is Parent Skill?"
   - Save the skill

2. **Create Specialized Skills**
   - Create new skills for each specialization (e.g., "Short Blades", "Long Blades", "Polearms")
   - Open each specialized skill
   - Check "Is Specialized Skill?"
   - A dropdown appears (when the skill is in a character sheet) - select the parent skill from the list
   - Save the skill

3. **Alternative: Drag & Drop (When in Actor Sheet)**
   - Create your specialization skills
   - Check "Is Specialized Skill?" on each
   - On the actor's skill list, drag specialized skills onto the parent skill
   - The parent/child relationship is automatically established

#### Example Setup: Fighting Skills

**Parent Skill:**
- Fighting (marked as parent)

**Specialized Skills:**
- Short Blades → Belongs to Fighting
- Long Blades → Belongs to Fighting
- Polearms → Belongs to Fighting
- Blunt Weapons → Belongs to Fighting
- Unarmed Combat → Belongs to Fighting

Once configured, these specialized skills will appear nested under "Fighting" on character sheets.

#### Flexible Implementation

You don't need to specialize all skills! You can mix and match:
- Keep some skills broad (e.g., "Shooting" without specializations)
- Specialize others (e.g., "Fighting" broken into weapon types)
- Reward specific characters with specializations for narrative reasons

### For Players

When specializations are set up:
- **Specialized skills appear nested** under parent skills on the character sheet
- **Rolling works normally** - click to roll specialized skills as usual
- **Better Rolls 2 Integration** - if installed, rolls use Better Rolls interface

### Rolling with Specializations

SWADE's specialization rules apply during game play:

**Example:**
- Character is trained in **Polearms (d6)**
- Character has **Long Blades (d8)** specialization
- Situation: Fighting with a dagger
- GM may allow **Long Blades** instead since daggers are similar to swords (-2 penalty if not exact match)
- Player rolls d8-2 instead of d6-2

## Compatibility

| System | Status | Notes |
|--------|--------|-------|
| SWADE 5.0.0+ | ✅ Full Support | Module requires SWADE system |
| Foundry v12-v14 | ✅ Supported | Tested on v14, compatible back to v12 |
| Better Rolls 2 | ✅ Compatible | Integrates seamlessly, not required |

## Technical Details

### Architecture

- **Script Type**: ES6 Modules
- **CSS Namespacing**: All classes prefixed with `swade-skill-specializations-` to prevent conflicts
- **API Usage**: Only public Foundry API methods
- **jQuery**: Minimal use for DOM traversal and animation compatibility with SWADE

### How It Works

1. **Skill Item Sheet Injection**
   - When a skill sheet renders, the module injects specialization settings UI
   - GMs toggle parent/specialized status via checkboxes
   - Flags store relationships between parent and child skills

2. **Actor Sheet Rendering**
   - When an actor sheet renders, the module reorganizes skill list elements
   - Specialized skills are moved to appear immediately after their parent
   - SWADE's native event delegation is preserved for context menus

3. **Drag & Drop**
   - Supports dropping skills onto parent skills to auto-establish relationships
   - Only functions when skills are already in an actor context

## Troubleshooting

### Specialization Settings Don't Appear in Item Sheet
- Make sure the skill is part of an actor's sheet (or open directly from an actor)
- Specialization settings only appear for skills of type "skill"

### Parent Skill Dropdown is Empty
- Ensure you've created and marked at least one skill as a parent
- Parent skills must be checked "Is Parent Skill?" in their settings
- The dropdown only shows parent skills in the same actor

### Nested Skills Not Appearing
- Verify the specialized skill has "Is Specialized Skill?" checked
- Confirm a parent skill is selected in the dropdown
- Try refreshing the sheet (close and reopen)

### Drag & Drop Not Working
- Drag & drop only works when skills are already on the actor
- Ensure the target skill has "Is Parent Skill?" checked
- The dragged skill must be of type "skill"

## Support & Development

- **Issues**: Report bugs at [GitHub Issues](https://github.com/yourusername/swade-skill-specializations/issues)
- **Questions**: Ask on [Foundry VTT Discord](https://discord.gg/foundryvtt) in #module-development
- **Source Code**: [GitHub Repository](https://github.com/yourusername/swade-skill-specializations)

## License

MIT License - See LICENSE file for details

## Credits

- Built for [Foundry Virtual Tabletop](https://foundryvtt.com/)
- Designed for [SWADE System](https://www.peginc.com/savage-worlds/)
- Integration testing with [Better Rolls 2](https://github.com/gcsebastian/fvtt-better-rolls-5e) (compatible)

## Changelog

### v1.0.0 (2026-08-16)
- ✅ Full refactor for Foundry v14 best practices
- ✅ Added comprehensive localization support
- ✅ Improved CSS namespacing
- ✅ Enhanced documentation
- ✅ Better code organization with JSDoc comments
- ✅ Updated manifest with GitHub URLs

### v0.1.0 (Initial Release)
- Initial module implementation
