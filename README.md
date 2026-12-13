# Chaebin Lee — Portfolio

Personal portfolio for my work in interaction design and creative technology. The site presents selected projects, an About gallery, and a filterable CV.

**Live site:** [chaebinlee.com](https://www.chaebinlee.com/)

## My contribution

I designed and implemented the front end, translated layouts from Figma into responsive HTML and CSS, and built small local tools for updating site content and design settings. The case studies describe projects with their own collaborators; their outcomes are separate from the implementation of this website.

## Key features

- Responsive About, Works, and CV views with hash-based navigation and keyboard and touch interactions.
- Project previews, image galleries, and a CV that can be filtered by discipline and exported as English or Korean PDFs.
- A local-only content editor for CV tags, photo order, captions, and design settings. Saved changes become part of the static site when committed and deployed.
- Reduced-motion handling for page transitions.

## Tech stack and implementation

The public site uses HTML, CSS, and JavaScript. Layout tokens and reusable styles are documented in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). `script.js` handles navigation and interactions, `cv-pdf.js` generates the CV export in the browser, and `cms_server.py` serves the local content editor on `127.0.0.1`.

## Getting started

Use Python 3 to start the local server from the repository root:

```sh
python3 cms_server.py
```

Open `http://127.0.0.1:8765/` for the site or `http://127.0.0.1:8765/cms.html` for the local editor. The editor's save actions modify content files in the working directory; review those changes before committing.

## Credits

Project images and case studies may include work by collaborators. See the credits shown with individual projects and [image-credits.html](image-credits.html) for image attribution.

## Detailed implementation notes (Korean)

공통 토큰, 그리드·레이아웃 프리미티브, UI 컴포넌트와 페이지별 CSS 소유 범위는 [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)에 정리했습니다.

[Figma의 이 프레임](https://www.figma.com/design/QZPSrHLiwno6DysYVifS9R/2026-Portfilio---CV?node-id=100-105&m=dev) 한 장에서 확인한 요소와 값으로 웹 화면을 구현했습니다.

CV 화면은 [별도 Figma 프레임](https://www.figma.com/design/QZPSrHLiwno6DysYVifS9R/2026-Portfilio---CV?node-id=107-312&m=dev)을 기준으로 구현했습니다.

ABOUT 화면은 [ABOUT 프레임](https://www.figma.com/design/QZPSrHLiwno6DysYVifS9R/2026-Portfilio---CV?node-id=133-639&m=dev)의 중앙 심볼, 소개 문단과 현재 관심사 배치를 기준으로 구현했습니다.

## 디자인 규칙

- 1920 × 1080px 원본, 흰 배경. 본문과 내비게이션은 브라우저의 색상 합성에 의존하지 않고 검정과 짙은 회색을 직접 지정합니다. ABOUT 갤러리가 중앙 소개 글 뒤로 지나갈 때는 반투명 흰 배경으로 글자 대비를 유지합니다.
- 왼쪽 24px 기준선에 로고와 프로젝트 이름, 오른쪽 24px 기준선에 메뉴와 `.ZIP` 표기.
- ABOUT / WORKS / CV 메뉴는 태블릿과 모바일 폭에서도 오른쪽 상단에 유지하며, 좁은 화면에서는 오른쪽 여백을 20px로 줄입니다.
- Helvetica Neue: 이름 18px, 메뉴 15px, 프로젝트 이름 28px, 상세 정보 20px. 맥북과 모바일에서는 화면 너비에 맞춰 축소합니다.
- 첫 프로젝트는 선택된 접힘 상태로 시작합니다. 선택한 제목은 검정, 나머지 제목은 짙은 회색으로 구분합니다.
- Figma의 로고와 화살표 SVG를 로컬 파일로 사용합니다. 양쪽 화살표는 동일한 원본을 좌우 반전해 표시합니다.
- 로고 폭은 이름 글자 크기의 2.5배, 로고와 이름 사이 간격은 글자 크기의 약 0.67배로 함께 축소됩니다.
- WORKS 화면 상단에는 제공된 SVG 심볼을 1920px 화면에서 395 × 376px로 중앙 배치하고, 작은 화면에서는 화면 폭과 높이에 맞춰 축소합니다.
- ABOUT에서는 상단 메뉴, 중앙 심볼·제목, 소개 글을 화면에 고정합니다. 첫 화면 아래에는 갤러리 윗부분이 44~72px 보이고, 스크롤하면 공유받은 사진 76장이 UI 뒤로 올라옵니다. 사진은 원본 비율 그대로 8px 간격으로 배치하며, 화면에 들어올 때 각각 짧게 올라옵니다. 첫 사진이 화면 상단에 닿으면 소개 글은 사진에 관한 한 문장으로 바뀌고, 위로 돌아가면 원래 글이 다시 나타납니다. 데스크톱 5열·태블릿 3열·모바일 2열을 사용합니다. 좌우 여백은 기존 그리드 기준선에 맞추고, 사진 파일은 메타데이터를 제거해 웹용으로 축소했습니다.
- WORKS의 프로젝트나 메뉴에 호버하면 심볼의 다섯 획이 중앙에서 바깥 끝으로 고르게 닦여 사라지고, 포인터가 벗어나면 다시 그려집니다.
- 펼친 상세 목록의 왼쪽은 프로젝트 제목 끝에, 오른쪽 설명의 끝은 `.ZIP` 시작점에 맞춥니다.

## 동작

- ABOUT / WORKS / CV 메뉴는 주소의 해시를 바꾸며 화면을 전환합니다. ABOUT의 중앙 심볼과 제목은 WORKS로 연결됩니다. CURRENT CURIOSITIES.ZIP 글자가 화면을 떠다니고, 누르면 옅어지면서 여섯 관심사 키워드가 대문자로 부드럽게 퍼져 떠다닙니다. 떠다니는 글자는 모두 10px이며 `difference` 효과를 사용합니다. Esc를 누르면 다시 제목으로 돌아옵니다. 심볼·제목 위에서는 두 줄 설명이, 관심사 제목 위에서는 `UNPACK`이 실제 마우스 커서로 나타납니다.
- 마우스로 프로젝트 행에 올리면 해당 항목이 열리고, 아래 제목들이 상세 내용의 높이만큼 부드럽게 밀려 내려옵니다. 마우스가 실제로 움직일 때만 호버 대상을 바꿔 레이아웃 이동이 다른 행의 자동 선택으로 이어지지 않게 합니다. 터치와 키보드에서는 클릭으로 열고 접을 수 있습니다.
- ECHO 상세 목록이 열리면 그 행의 `.ZIP` 표기가 잠시 사라지고, 목록이 접히면 다시 나타납니다.
- 정밀 포인터 환경에서는 기본 마우스 커서를 18px Medium 두께의 문자 커서로 대체합니다. 선택하지 않은 프로젝트에 올리면 `[+]`, 선택한 프로젝트에 올리면 `[-]`를 표시합니다. 메뉴와 이동 버튼은 각각 다른 표시를 사용하고 터치 환경에서는 기본 동작을 유지합니다.
- 오른쪽 위 화살표는 사용 가능할 때 양쪽 모두 검정 100%, 목록 끝에서 사용 불가능할 때만 30% 투명도로 표시합니다. 화살표 사이의 별도 펼침 버튼은 없으며, 화살표를 누르면 이전·다음 프로젝트가 열립니다.
- 프로젝트 제목 행은 글자 크기에 비례한 행간을 사용해 화면 폭이 달라져도 간격 비율을 유지합니다. 모바일의 여러 줄 제목도 같은 행간을 따릅니다.
- 실제 다운로드 파일은 제공되지 않아 `.ZIP`은 디자인의 표기로 유지했습니다.

## CV 그리드

- 빨간 5열 기준선과 현재 화면 요소의 가로 기준선은 기본으로 숨깁니다. `G` 키로 켜고 끌 수 있고, `?grid=1`을 주소에 붙이면 바로 표시할 수 있습니다. 560px 이하에서는 좌우 여백이 24px에서 20px로 바뀝니다.
- 데스크톱 그리드는 좌우 24px 여백 사이를 5개의 같은 열로 나눕니다. 1920px 원본에서 열 기준선은 약 398px, 772px, 1147px, 1522px이며 CV 섹션 제목과 본문은 이 선에 맞춰 배치합니다.
- 데스크톱에서 소개 문구와 분야 태그의 시작점은 PROJECTS 제목의 시작점에 맞춥니다.
- Education, Experience, Exhibitions는 왼쪽 열에, Projects, Research, Activities, Languages는 오른쪽 열에 배치합니다. 이력 항목 사이 40px과 섹션 사이 100px을 기준으로 세로 리듬을 맞춥니다.
- 1200px 이하에서는 두 목록을 한 열로 이어 배치하고, 화면 너비에 맞춰 5열 기준선을 유지합니다. 560px 이하에서는 섹션 제목과 내용을 위아래로 배치합니다.
- 데스크톱에서는 CV 화면을 고정하고 왼쪽 이력과 오른쪽 프로젝트 목록을 각각 독립적으로 스크롤합니다. Education, Experience, Exhibitions, Projects 제목은 해당 목록을 스크롤하는 동안 상단에 붙습니다. 1200px 이하 태블릿과 모바일에서는 이력과 프로젝트를 한 열로 이어서 페이지 전체를 스크롤합니다.
- 데스크톱 목록은 항목 시작점 근처에서 가볍게 스냅되며, 각 항목이 위로 나가거나 아래에서 들어올 때 날짜·제목·설명 블록 전체의 투명도가 짧게 변합니다. 마지막 항목까지 완전히 지나가 목록 끝에 닿으면 해당 목록이 자동으로 처음으로 돌아갑니다. 태블릿과 모바일은 섹션 시작점 근처에서 가볍게 스냅되며, 새 항목이 화면에 들어올 때 짧게 올라옵니다.
- 분야 태그를 누르면 해당 분야만 표시되고, 다른 태그를 추가로 누르면 해당 분야들이 함께 표시됩니다. 한 개만 선택된 태그를 다시 누르면 전체가 표시됩니다. 프로젝트·리서치에 필터를 적용하고, 학력·경력·전시·활동·언어는 항상 유지합니다.
- CV 화면의 DOWNLOAD .PDF에서 영어 또는 한국어 PDF를 받을 수 있습니다.
- ABOUT / WORKS / CV를 전환하면 새 화면의 제목과 항목이 순서대로 짧게 올라옵니다. CV에서는 상단 소개가 먼저, 양쪽 스크롤 목록은 각자의 순서대로 동시에 나타납니다. 모션 감소 설정에서는 이 효과를 생략합니다.

## 콘텐츠 CMS

터미널에서 프로젝트 폴더로 이동한 뒤 `python3 cms_server.py`를 실행하고 `http://127.0.0.1:8765/cms.html`을 엽니다.

프로젝트의 글자 크기·자간·행간·소제목/본문 간격은 `http://127.0.0.1:8765/design-manager.html`에서 편집합니다. 템플릿 1은 Project ECHO, 템플릿 2는 SAVY가 기준 미리보기이며 About, Works 메인, CV도 각각 편집할 수 있습니다. PC와 모바일 값을 따로 조절하고 저장 버튼을 누르면 `design-settings.js`에 기록됩니다. 프로젝트 설정은 같은 템플릿의 모든 프로젝트에, About·Works·CV 설정은 각 페이지에 적용됩니다. 저장된 파일을 배포하려면 Git에 커밋하고 푸시합니다.

- **CV 태그**에서 검색으로 항목을 찾고 5개 분야 태그를 선택한 다음 **태그 저장**을 누르면 `cv-tags.js`에 저장됩니다.
- **About 사진 순서**에서 사진 카드를 드래그하거나 좌우 이동 버튼을 누르고 **순서 저장**을 누르면 `about-order.js`에 저장됩니다. About 미리보기를 새로고침하면 새 순서가 적용됩니다.
- **About 코멘트**에서 About 사진마다 한국어 코멘트를 입력하고 **코멘트 저장**을 누르면 `about-captions.js`에 저장됩니다. 사진을 크게 열면 코멘트가 나타납니다.
- **Project ECHO 코멘트**에서도 전시 사진과 월드 몽타주에 한국어 코멘트를 입력합니다. 결과는 `project-echo-captions.js`에 저장됩니다. 빈칸인 사진은 확대 화면에서 코멘트를 표시하지 않습니다.
- **LIEU 갤러리**에서 사진과 영상을 갤러리에서 제외하거나, 사진의 확대 화면 코멘트를 입력합니다. 결과는 `lieu-gallery-data.js`에 저장됩니다. 제외한 항목의 원본 파일은 남아 있어 다시 표시할 수 있습니다.
- **커서 프리뷰**에서 현재 웹사이트에 적용된 8개 커서 상태를 실제 크기와 `difference` 색 반전으로 비교할 수 있습니다.

CMS 서버는 로컬 컴퓨터의 `127.0.0.1`에서만 실행됩니다. GitHub의 정적 사이트에 변경을 반영하려면 저장 후 변경된 `cv-tags.js`, `about-order.js`, `about-captions.js`, `project-echo-captions.js`, 또는 `lieu-gallery-data.js`를 커밋해 푸시해야 합니다. 공개 사이트에서는 방문자가 태그로 필터링할 수 있으며, CMS 저장 기능은 로컬 서버에서만 동작합니다.
