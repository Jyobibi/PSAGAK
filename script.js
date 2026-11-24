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

    /* 초기화 버튼 */
    let resetButton = document.querySelector("#resetButton");

    resetButton.addEventListener("click", function() {
        profileName.value = "";
        profileMessage.value = "";
        myName.textContent = "프로필 이름";
        friendName.textContent = "프로필 이름";
        friendMessage.textContent = "상태 메시지";
        photoZoom.value = 100;
        photoEdit.style.transform = "scale(1)";
    });

    /* 프로필 사진 확대 축소 */
    let photoZoom = document.querySelector("#photoZoom");
    let photoEdit = document.querySelector("#photoEdit");

    photoZoom.addEventListener("input", function() {
        let zoom = photoZoom.value / 100;
        photoEdit.style.transform = "scale(" + zoom + ")";
    });
};
