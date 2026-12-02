window.PRINCE_BOSS_CONFIG = {
  "schemaVersion": 1,
  "bosses": [
    {
      "id": "chapter1_boss_1",
      "name": "Boss 1 · 皇廷看更隊長",
      "chapter": 1,
      "type": "boss",
      "normalSize": 400,
      "hp": 200,
      "attackDamage": 2,
      "movementSpeed": 75,
      "detectionRange": 600,
      "attackRange": 190,
      "aiType": "boss",
      "assetFolder": null,
      "animations": {
        "attack": {
          "frames": [
            {
              "path": "images/chapter1/boss/chapter1_boss_1_attack.webp",
              "label": "attack"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "attack_skin_1": {
          "frames": [
            {
              "path": "images/chapter1/boss/chapter1_boss_1_attack_skin 1.webp",
              "label": "attack_skin_1"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "attack_skin2": {
          "frames": [
            {
              "path": "images/chapter1/boss/chapter1_boss_1_attack_skin2.webp",
              "label": "attack_skin2"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "hit": {
          "frames": [
            {
              "path": "images/chapter1/boss/chapter1_boss_1_hit.webp",
              "label": "hit"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "idle": {
          "frames": [
            {
              "path": "images/chapter1/boss/chapter1_boss_1_idle.webp",
              "label": "idle"
            }
          ],
          "fps": 6,
          "loop": true,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "normal": {
          "frames": [
            {
              "path": "images/chapter1/boss/chapter1_boss_1_normal.webp",
              "label": "normal"
            }
          ],
          "fps": 6,
          "loop": true,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "walk": {
          "frames": [
            {
              "path": "images/chapter1/boss/chapter1_boss_1_walk1.webp",
              "label": "walk1"
            },
            {
              "path": "images/chapter1/boss/chapter1_boss_1_walk2.webp",
              "label": "walk2"
            },
            {
              "path": "images/chapter1/boss/chapter1_boss_1_walk3.webp",
              "label": "walk3"
            },
            {
              "path": "images/chapter1/boss/chapter1_boss_1_walk4.webp",
              "label": "walk4"
            }
          ],
          "fps": 8,
          "loop": true,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        }
      },
      "legacy": true,
      "source": "enemy-visual-editor-targets",
      "visualConfig": {
        "scale": 1,
        "offsetX": 0,
        "offsetY": 0,
        "poses": {},
        "attackMode": 1,
        "projectileScale": 1,
        "projectileRange": 1,
        "projectileRotation": 180,
        "groundScale": 1,
        "groundDuration": 850,
        "groundOffsetX": 0,
        "groundOffsetY": 0
      },
      "bossConfig": {
        "maxHp": 200,
        "size": 400,
        "movementSpeed": 75,
        "detectionRange": 600,
        "attackRange": 190,
        "damage": 2,
        "attackMode": 3,
        "cooldownMs": 1100,
        "introMs": 900,
        "healthBarLabel": "Boss 1 · 皇廷看更隊長",
        "healthBarColor": "#e75b5d",
        "deathDurationMs": 2450,
        "introAction": "intro",
        "deathAction": "death",
        "introSfx": "",
        "phases": [
          {
            "triggerType": "hpPercent",
            "threshold": 80,
            "triggerValue": 0,
            "animation": "attack",
            "skillId": "",
            "sfxKey": "bossPhase",
            "attackMode": 3,
            "damage": 2,
            "cooldownMs": 1100,
            "movementSpeed": 85,
            "attackRange": 190,
            "attackPoseMs": 700,
            "transitionDelayMs": 1200
          }
        ],
        "schemaVersion": 1
      },
      "updatedAt": "2026-11-12T14:03:49.446Z"
    },
    {
      "id": "chapter2_boss_1",
      "name": "Boss 1 · 隱藏頭目",
      "chapter": 2,
      "type": "boss",
      "normalSize": 100,
      "hp": null,
      "attackDamage": null,
      "movementSpeed": null,
      "detectionRange": null,
      "attackRange": null,
      "aiType": "legacy-runtime",
      "assetFolder": null,
      "animations": {
        "attack": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_1/chapter2_boss_1_attack.webp",
              "label": "attack"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "hit": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_1/chapter2_boss_1_hit.webp",
              "label": "hit"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "idle": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_1/chapter2_boss_1_idle.webp",
              "label": "idle"
            }
          ],
          "fps": 6,
          "loop": true,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "normal": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_1/chapter2_boss_1_normal.webp",
              "label": "normal"
            }
          ],
          "fps": 6,
          "loop": true,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "walk": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_1/chapter2_boss_1_walk1.webp",
              "label": "walk1"
            },
            {
              "path": "images/chapter2/enemies/chapter2_boss_1/chapter2_boss_1_walk2.webp",
              "label": "walk2"
            },
            {
              "path": "images/chapter2/enemies/chapter2_boss_1/chapter2_boss_1_walk3.webp",
              "label": "walk3"
            },
            {
              "path": "images/chapter2/enemies/chapter2_boss_1/chapter2_boss_1_walk4.webp",
              "label": "walk4"
            },
            {
              "path": "images/chapter2/enemies/chapter2_boss_1/chapter2_boss_1_walk5.webp",
              "label": "walk5"
            },
            {
              "path": "images/chapter2/enemies/chapter2_boss_1/chapter2_boss_1_walk6.webp",
              "label": "walk6"
            },
            {
              "path": "images/chapter2/enemies/chapter2_boss_1/chapter2_boss_1_walk7.webp",
              "label": "walk7"
            },
            {
              "path": "images/chapter2/enemies/chapter2_boss_1/chapter2_boss_1_walk8.webp",
              "label": "walk8"
            }
          ],
          "fps": 8,
          "loop": true,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        }
      },
      "legacy": true,
      "source": "enemy-visual-editor-targets",
      "visualConfig": {
        "scale": 1,
        "offsetX": 0,
        "offsetY": 0,
        "poses": {},
        "attackMode": 1,
        "projectileScale": 1,
        "projectileRange": 1,
        "projectileRotation": 180,
        "groundScale": 1,
        "groundDuration": 850,
        "groundOffsetX": 0,
        "groundOffsetY": 0
      }
    },
    {
      "id": "chapter2_boss_2",
      "name": "Boss 2 · 蜘蛛王",
      "chapter": 2,
      "type": "boss",
      "normalSize": 100,
      "hp": null,
      "attackDamage": null,
      "movementSpeed": null,
      "detectionRange": null,
      "attackRange": null,
      "aiType": "legacy-runtime",
      "assetFolder": null,
      "animations": {
        "attack": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_2/chapter2_boss_2_attack.webp",
              "label": "attack"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "hit": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_2/chapter2_boss_2_hit.webp",
              "label": "hit"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "hit2": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_2/chapter2_boss_2_hit2.webp",
              "label": "hit2"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "idle": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_2/chapter2_boss_2_idle.webp",
              "label": "idle"
            }
          ],
          "fps": 6,
          "loop": true,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "normal": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_2/chapter2_boss_2_normal.webp",
              "label": "normal"
            }
          ],
          "fps": 6,
          "loop": true,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "runway1": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_2/chapter2_boss_2_runway1.webp",
              "label": "runway1"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "runway2": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_2/chapter2_boss_2_runway2.webp",
              "label": "runway2"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "runway3": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_2/chapter2_boss_2_runway3.webp",
              "label": "runway3"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "runway4": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_2/chapter2_boss_2_runway4.webp",
              "label": "runway4"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "skin1": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_2/chapter2_boss_2_skin1.webp",
              "label": "skin1"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "skin2": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_2/chapter2_boss_2_skin2.webp",
              "label": "skin2"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "walk": {
          "frames": [
            {
              "path": "images/chapter2/enemies/chapter2_boss_2/chapter2_boss_2_walk1.webp",
              "label": "walk1"
            },
            {
              "path": "images/chapter2/enemies/chapter2_boss_2/chapter2_boss_2_walk2.webp",
              "label": "walk2"
            },
            {
              "path": "images/chapter2/enemies/chapter2_boss_2/chapter2_boss_2_walk3.webp",
              "label": "walk3"
            },
            {
              "path": "images/chapter2/enemies/chapter2_boss_2/chapter2_boss_2_walk4.webp",
              "label": "walk4"
            }
          ],
          "fps": 8,
          "loop": true,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        }
      },
      "legacy": true,
      "source": "enemy-visual-editor-targets",
      "visualConfig": {
        "scale": 1,
        "offsetX": 0,
        "offsetY": 0,
        "poses": {},
        "attackMode": 1,
        "projectileScale": 1,
        "projectileRange": 1,
        "projectileRotation": 180,
        "groundScale": 1,
        "groundDuration": 850,
        "groundOffsetX": 0,
        "groundOffsetY": 0
      }
    },
    {
      "id": "chapter3_boss_1",
      "name": "Boss 1 · 雷暴海王",
      "chapter": 3,
      "type": "boss",
      "normalSize": 100,
      "hp": null,
      "attackDamage": null,
      "movementSpeed": null,
      "detectionRange": null,
      "attackRange": null,
      "aiType": "legacy-runtime",
      "assetFolder": null,
      "animations": {
        "attack": {
          "frames": [
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_attack.webp",
              "label": "attack"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "hit": {
          "frames": [
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_hit.webp",
              "label": "hit"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "idle": {
          "frames": [
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_idle.webp",
              "label": "idle"
            }
          ],
          "fps": 6,
          "loop": true,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "jump1": {
          "frames": [
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_jump1.webp",
              "label": "jump1"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "jump2": {
          "frames": [
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_jump2.webp",
              "label": "jump2"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "jump3": {
          "frames": [
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_jump3.webp",
              "label": "jump3"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "normal": {
          "frames": [
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_normal.webp",
              "label": "normal"
            }
          ],
          "fps": 6,
          "loop": true,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "skill1": {
          "frames": [
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_skill1.webp",
              "label": "skill1"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "skill2": {
          "frames": [
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_skill2.webp",
              "label": "skill2"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "skill3": {
          "frames": [
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_skill3.webp",
              "label": "skill3"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "skill4": {
          "frames": [
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_skill4.webp",
              "label": "skill4"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "walk": {
          "frames": [
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_walk1.webp",
              "label": "walk1"
            },
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_walk2.webp",
              "label": "walk2"
            },
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_walk3.webp",
              "label": "walk3"
            },
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_walk4.webp",
              "label": "walk4"
            },
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_walk5.webp",
              "label": "walk5"
            },
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_walk6.webp",
              "label": "walk6"
            },
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_walk7.webp",
              "label": "walk7"
            },
            {
              "path": "images/chapter3/enemies/chapter3_boss/chapter3_boss_1_walk8.webp",
              "label": "walk8"
            }
          ],
          "fps": 8,
          "loop": true,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        }
      },
      "legacy": true,
      "source": "enemy-visual-editor-targets",
      "visualConfig": {
        "scale": 1,
        "offsetX": 0,
        "offsetY": 0,
        "poses": {},
        "attackMode": 1,
        "projectileScale": 1,
        "projectileRange": 1,
        "projectileRotation": 180,
        "groundScale": 1,
        "groundDuration": 850,
        "groundOffsetX": 0,
        "groundOffsetY": 0
      }
    },
    {
      "id": "chapter4_boss_1",
      "name": "冰晶女王",
      "type": "boss",
      "normalSize": 120,
      "hp": 120,
      "attackMode": 3,
      "bossConfig": {
        "size": 120,
        "maxHp": 120,
        "healthBarLabel": "冰晶女王",
        "healthBarColor": "#66dfff",
        "damage": 12,
        "cooldownMs": 4200,
        "movementSpeed": 110,
        "attackRange": 500,
        "deathDurationMs": 2450,
        "phases": [
          {
            "triggerType": "hpPercent",
            "threshold": 80,
            "triggerValue": 0,
            "animation": "attack",
            "skillId": "ice_wake",
            "sfxKey": "bossPhase",
            "attackMode": 2,
            "damage": 8,
            "cooldownMs": 4700,
            "movementSpeed": 85,
            "attackRange": 190,
            "attackPoseMs": 900,
            "transitionDelayMs": 800
          },
          {
            "triggerType": "hpPercent",
            "threshold": 60,
            "triggerValue": 0,
            "animation": "attack",
            "skillId": "ice_wheel",
            "sfxKey": "bossPhase",
            "attackMode": 2,
            "damage": 10,
            "cooldownMs": 4300,
            "movementSpeed": 85,
            "attackRange": 190,
            "attackPoseMs": 950,
            "transitionDelayMs": 800
          },
          {
            "triggerType": "hpPercent",
            "threshold": 40,
            "triggerValue": 0,
            "animation": "attack",
            "skillId": "frost_judgement",
            "sfxKey": "bossPhase",
            "attackMode": 3,
            "damage": 14,
            "cooldownMs": 5200,
            "movementSpeed": 85,
            "attackRange": 190,
            "attackPoseMs": 1250,
            "transitionDelayMs": 800
          },
          {
            "triggerType": "hpPercent",
            "threshold": 20,
            "triggerValue": 0,
            "animation": "attack",
            "skillId": "crystal_lotus",
            "sfxKey": "bossPhase",
            "attackMode": 2,
            "damage": 12,
            "cooldownMs": 3800,
            "movementSpeed": 85,
            "attackRange": 190,
            "attackPoseMs": 1150,
            "transitionDelayMs": 800
          },
          {
            "triggerType": "hpPercent",
            "threshold": 10,
            "triggerValue": 0,
            "animation": "attack",
            "skillId": "lotus_overload",
            "sfxKey": "bossPhase",
            "attackMode": 3,
            "damage": 16,
            "cooldownMs": 3500,
            "movementSpeed": 85,
            "attackRange": 190,
            "attackPoseMs": 1500,
            "transitionDelayMs": 0
          }
        ],
        "detectionRange": 600,
        "attackMode": 3,
        "introMs": 900,
        "introAction": "intro",
        "deathAction": "death",
        "introSfx": "",
        "schemaVersion": 1
      },
      "chapter": 4,
      "aiType": "boss",
      "movementSpeed": 110,
      "detectionRange": 600,
      "attackRange": 500,
      "attackDamage": 12,
      "updatedAt": "2026-11-12T13:46:35.274Z",
      "animations": {
        "normal": {
          "frames": [
            {
              "path": "images/chapter4/enemies/chapter4_boss/chapter4_boss_1_normal.webp",
              "label": "chapter4_boss_1_normal.webp",
              "name": "chapter4_boss_1_normal.webp"
            }
          ],
          "fps": 6,
          "loop": true,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "idle": {
          "frames": [
            {
              "path": "images/chapter4/enemies/chapter4_boss/chapter4_boss_1_idle.webp",
              "label": "chapter4_boss_1_idle.webp",
              "name": "chapter4_boss_1_idle.webp"
            }
          ],
          "fps": 6,
          "loop": true,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "attack": {
          "frames": [
            {
              "path": "images/chapter4/enemies/chapter4_boss/chapter4_boss_1_attack.webp",
              "label": "chapter4_boss_1_attack.webp",
              "name": "chapter4_boss_1_attack.webp"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "attack_1": {
          "frames": [
            {
              "path": "images/chapter4/enemies/chapter4_boss/chapter4_boss_1_attack_1.webp",
              "label": "chapter4_boss_1_attack_1.webp",
              "name": "chapter4_boss_1_attack_1.webp"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "hit": {
          "frames": [
            {
              "path": "images/chapter4/enemies/chapter4_boss/chapter4_boss_1_hit.webp",
              "label": "chapter4_boss_1_hit.webp",
              "name": "chapter4_boss_1_hit.webp"
            }
          ],
          "fps": 8,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "walk": {
          "frames": [
            {
              "path": "images/chapter4/enemies/chapter4_boss/chapter4_boss_1_walk1.webp",
              "label": "walk1",
              "name": "chapter4_boss_1_walk1.webp"
            },
            {
              "path": "images/chapter4/enemies/chapter4_boss/chapter4_boss_1_walk2.webp",
              "label": "walk2",
              "name": "chapter4_boss_1_walk2.webp"
            },
            {
              "path": "images/chapter4/enemies/chapter4_boss/chapter4_boss_1_walk3.webp",
              "label": "walk3",
              "name": "chapter4_boss_1_walk3.webp"
            },
            {
              "path": "images/chapter4/enemies/chapter4_boss/chapter4_boss_1_walk4.webp",
              "label": "walk4",
              "name": "chapter4_boss_1_walk4.webp"
            },
            {
              "path": "images/chapter4/enemies/chapter4_boss/chapter4_boss_1_walk5.webp",
              "label": "walk5",
              "name": "chapter4_boss_1_walk5.webp"
            },
            {
              "path": "images/chapter4/enemies/chapter4_boss/chapter4_boss_1_walk6.webp",
              "label": "walk6",
              "name": "chapter4_boss_1_walk6.webp"
            },
            {
              "path": "images/chapter4/enemies/chapter4_boss/chapter4_boss_1_walk7.webp",
              "label": "walk7",
              "name": "chapter4_boss_1_walk7.webp"
            },
            {
              "path": "images/chapter4/enemies/chapter4_boss/chapter4_boss_1_walk8.webp",
              "label": "walk8",
              "name": "chapter4_boss_1_walk8.webp"
            }
          ],
          "fps": 8,
          "loop": true,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        },
        "projectile": {
          "frames": [
            {
              "path": "images/chapter4/enemies/chapter4_boss/chapter4_boss_1_bullet_.webp",
              "label": "chapter4_boss_1_bullet_.webp",
              "name": "chapter4_boss_1_bullet_.webp"
            }
          ],
          "fps": 6,
          "loop": false,
          "size": 100,
          "x": 0,
          "y": 0,
          "anchorX": 0.5,
          "anchorY": 1,
          "groundAlignment": true
        }
      }
    }
  ]
};
