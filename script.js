
window.onload = function() {
    /* 이름 변경 */
    let profileName = document.querySelector("#profileName");
    let myName = document.querySelector("#myName");
    let friendName = document.querySelector("#friendName");

    profileName.addEventListener("input", function() {
        myName.textContent = profileName.value;
        friendName.textContent = profileName.value;

        if (profileName.value == "") {
            myName.textContent = "이름";
            friendName.textContent = "이름";
        }
    });

    /* 상태 메시지 변경 */
    let profileMessage = document.querySelector("#profileMessage");
    let friendMessage = document.querySelector("#friendMessage");

    profileMessage.addEventListener("input", function() {
        friendMessage.textContent = profileMessage.value;

        if (profileMessage.value == "") {
            friendMessage.textContent = "상태 메시지";
        }
    });

    /* 프로필 사진 */
    let photoInput = document.querySelector("#photoInput");
    let photoEdit = document.querySelector("#photoEdit");
    let myPhoto = document.querySelector("#myPhoto");
    let friendPhoto = document.querySelector("#friendPhoto");
    let chatPhoto = document.querySelector("#chatPhoto");

    /* 확대 축소 및 위치 조정 */
    let photoZoom = document.querySelector("#photoZoom");
    let photoX = document.querySelector("#photoX");
    let photoY = document.querySelector("#photoY");

    function changePhoto() {
        let zoom = photoZoom.value / 100;
        let x = photoX.value * (zoom - 1) / 2;
        let y = photoY.value * (zoom - 1) / 2;

        let change = "translate(" + x + "%, " + y + "%) scale(" + zoom + ")";

        photoEdit.style.transform = change;
        myPhoto.style.transform = change;
        friendPhoto.style.transform = change;
        chatPhoto.style.transform = change;
    }

    photoZoom.addEventListener("input", function() {
        changePhoto();
    });

    photoX.addEventListener("input", function() {
        changePhoto();
    });

    photoY.addEventListener("input", function() {
        changePhoto();
    });

    /* 이미지 업로드 */
    photoInput.addEventListener("change", function() {
        let file = photoInput.files[0];

        if (file) {
            let reader = new FileReader();

            reader.onload = function() {
                photoEdit.src = reader.result;
                myPhoto.src = reader.result;
                friendPhoto.src = reader.result;
                chatPhoto.src = reader.result;

                photoZoom.value = 100;
                photoX.value = 0;
                photoY.value = 0;
                changePhoto();
            };

            reader.readAsDataURL(file);
        }
    });

    /* 초기화 버튼 */
    let resetButton = document.querySelector("#resetButton");

    resetButton.addEventListener("click", function() {
        profileName.value = "";
        profileMessage.value = "";

        myName.textContent = "이름";
        friendName.textContent = "이름";
        friendMessage.textContent = "상태 메시지";

        photoInput.value = "";

        photoEdit.src = "image/jungwoo.jpeg";
        myPhoto.src = "image/jungwoo.jpeg";
        friendPhoto.src = "image/jungwoo.jpeg";
        chatPhoto.src = "image/jungwoo.jpeg";

        photoZoom.value = 100;
        photoX.value = 0;
        photoY.value = 0;
        changePhoto();
    });

    /* 이미지 저장 */
    let saveButton = document.querySelector("#saveButton");

    saveButton.addEventListener("click", function() {
        if (!photoEdit.complete || photoEdit.naturalWidth == 0) {
            alert("이미지가 준비되지 않았습니다.");
            return;
        }

        let canvas = document.createElement("canvas");
        canvas.width = 400;
        canvas.height = 400;

        let ctx = canvas.getContext("2d");

        let zoom = photoZoom.value / 100;
        let x = photoX.value * (zoom - 1) / 2;
        let y = photoY.value * (zoom - 1) / 2;

        let ratio = Math.max(
            canvas.width / photoEdit.naturalWidth,
            canvas.height / photoEdit.naturalHeight
        );

        let width = photoEdit.naturalWidth * ratio * zoom;
        let height = photoEdit.naturalHeight * ratio * zoom;

        let left = (canvas.width - width) / 2 + canvas.width * x / 100;
        let top = (canvas.height - height) / 2 + canvas.height * y / 100;

        ctx.drawImage(photoEdit, left, top, width, height);

        let link = document.createElement("a");
        link.download = "PSAGAK_profile.png";

        try {
            link.href = canvas.toDataURL("image/png");
            link.click();
        } catch (error) {
            alert("이미지를 저장할 수 없습니다. Live Server에서 실행해 주세요.");
        }
    });
};
