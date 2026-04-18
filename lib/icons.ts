/**
 * All icon/object assets used in HARU are exported vectors from the Figma
 * source. Using the Figma asset URLs directly (via `<img src>`) guarantees
 * pixel-exact parity with the design.
 *
 * Assets are cached 7 days on Figma's CDN.
 */
export const icons = {
  // Status bar (from node 1:423 extraction)
  statusSignal:
    "https://www.figma.com/api/mcp/asset/2247a9fe-3bd5-46e4-a0a4-ce86e67c931a",
  statusWifi:
    "https://www.figma.com/api/mcp/asset/8f04a884-a6af-43cb-8f8b-1ccb124cb605",
  batteryLevels:
    "https://www.figma.com/api/mcp/asset/99920a9d-034d-4cc4-badf-920ec2f1c2c1",
  batteryOutline:
    "https://www.figma.com/api/mcp/asset/71ad46d4-57ef-45ca-bbd1-584a5a3ed18c",

  // Top bar
  logo: "https://www.figma.com/api/mcp/asset/8e0cc397-d327-4cb5-ad72-a3401aee5c01",
  bell: "https://www.figma.com/api/mcp/asset/98faedca-f12f-4487-b184-9dc781e15d80",

  // Home page indicator
  pageIndicator:
    "https://www.figma.com/api/mcp/asset/a3377836-b66b-4da4-8b7d-d6c6861f2755",

  // Bottom nav (from node 1:423 extraction)
  navHome:
    "https://www.figma.com/api/mcp/asset/aec69f9a-6f5c-4056-b838-b32d429f6741",
  navSearch:
    "https://www.figma.com/api/mcp/asset/f0b8c04d-1243-423f-8cbe-5c0db144a641",
  navHabit:
    "https://www.figma.com/api/mcp/asset/c68d1e3e-d1d6-45df-bb63-a2296fdab652",
  navSleep:
    "https://www.figma.com/api/mcp/asset/8ae175bc-9a5e-4a21-b85d-cb771de6924f",

  // Player icons (from node 1:939 extraction)
  playerBack:
    "https://www.figma.com/api/mcp/asset/bead7df5-f014-4ab3-b8a6-66526fa365d4",
  playerBgm:
    "https://www.figma.com/api/mcp/asset/e27bcd36-f2ba-4f3e-834d-6f7847ae7a32",
  playerShare:
    "https://www.figma.com/api/mcp/asset/2ae04c0b-68ee-4ddf-ac7f-137e92c34bbe",
  playerLike:
    "https://www.figma.com/api/mcp/asset/25a6394c-1ef6-420f-8b09-17a767f5852b",
  playerCircle:
    "https://www.figma.com/api/mcp/asset/dda4d350-70aa-4c81-8695-60fd97fad9e7",
  playerTriangle:
    "https://www.figma.com/api/mcp/asset/647247e6-903d-4edf-9203-d84be59bd2d1",
  playerRepeatTop:
    "https://www.figma.com/api/mcp/asset/2a1dec01-ea96-48f8-9a99-182335e3f38c",
  playerRepeatBot:
    "https://www.figma.com/api/mcp/asset/49da0157-631e-4b78-b5b1-153dacee5900",
  fullIcon:
    "https://www.figma.com/api/mcp/asset/44007a3d-b474-4431-9f11-49b94b590cbd",
  progressDot:
    "https://www.figma.com/api/mcp/asset/503380bb-a215-4581-877e-b4da7297b265",
  teacherAvatarFrame:
    "https://www.figma.com/api/mcp/asset/02f78af0-63fd-4e67-bf09-d80cb7e72bb1",

  // Fullscreen player (from node 1:910 extraction)
  pauseCircle:
    "https://www.figma.com/api/mcp/asset/d12c2b62-a118-4d8a-adc9-93d3c579c3e1",
  playerDownload:
    "https://www.figma.com/api/mcp/asset/a54026f9-6f57-46cd-b8ca-0d9659e196d5",
  playerAdd:
    "https://www.figma.com/api/mcp/asset/68abbea4-eed3-4197-ab72-7dbb0d31774f",
  player10sBack:
    "https://www.figma.com/api/mcp/asset/9da75691-f27d-4c27-b6e3-e8c78007aaba",
  player10sForward:
    "https://www.figma.com/api/mcp/asset/fee924f4-c332-4bc1-9821-c44cd7622198",
  chevronArrow:
    "https://www.figma.com/api/mcp/asset/2a62967b-f27b-4729-8a5e-dbe04eab538c",
  chevronCircle:
    "https://www.figma.com/api/mcp/asset/43dee9fc-c2e0-4b3e-9117-d4fb8bead828",
  skipIcon:
    "https://www.figma.com/api/mcp/asset/0540b975-de44-47ea-b5c6-1055ada6450a",

  // My page (Figma 1596:16873)
  myAvatar:
    "https://www.figma.com/api/mcp/asset/22820e59-07a8-4396-a9e2-43d063a7a55a",
  myAvatarSmall:
    "https://www.figma.com/api/mcp/asset/3da9e49a-70d5-48bc-8f1d-b7b8a6f81b95",
  mySettingsGearCircle:
    "https://www.figma.com/api/mcp/asset/6ca96562-42f7-403a-bedd-d59be3d7a4af",
  myArrowRight:
    "https://www.figma.com/api/mcp/asset/d89372a8-5071-4a5a-8094-cb5145555feb",
  myCalDay:
    "https://www.figma.com/api/mcp/asset/dd927e07-ba42-4108-a320-10eed5657f36",
  myCalRange:
    "https://www.figma.com/api/mcp/asset/8b0ba355-e51a-4655-bc6d-43c170e49dce",
  myDivider:
    "https://www.figma.com/api/mcp/asset/8627a6b4-9ef9-4773-9e02-74771ed7ee8f",
  myDividerLine:
    "https://www.figma.com/api/mcp/asset/19d23fa0-fe82-46bf-bd04-f9bae858d0ed",
  myHelpNoti:
    "https://www.figma.com/api/mcp/asset/3506702d-49de-4d46-bb93-c8a27b88b781",
  myHelpQuestion:
    "https://www.figma.com/api/mcp/asset/ca48c9e3-541d-4a1d-bb02-abbba641d5a6",
  myHelpAsk:
    "https://www.figma.com/api/mcp/asset/2ee1425e-2797-4971-9243-2840fb46dbea",
  myHelpPersonal:
    "https://www.figma.com/api/mcp/asset/ff5f724a-af6b-43a2-9f4b-243b1284da01",
  myHelpAgreement:
    "https://www.figma.com/api/mcp/asset/f1bf9b08-cb26-43e0-9f2e-290f5479dd51",
  snsInstagram:
    "https://www.figma.com/api/mcp/asset/bf28497f-a54d-4b3d-9e8a-ae74d8fc0411",
  snsFacebook:
    "https://www.figma.com/api/mcp/asset/3281f4f4-2e4e-40cc-beee-51f7db6ef1c9",
  snsYoutube:
    "https://www.figma.com/api/mcp/asset/34701a20-c5f0-437e-b0d2-af915032c258",
  snsNaver:
    "https://www.figma.com/api/mcp/asset/c2fcc6c1-716e-4069-81f6-fe156334d955",
};
