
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

    let originalPhoto = null;
    let faceX = null;
    let faceY = null;


    /* 확대 축소 및 위치 조정 */
    let photoZoom = document.querySelector("#photoZoom");
    let photoX = document.querySelector("#photoX");
    let photoY = document.querySelector("#photoY");

    let canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 400;

    let ctx = canvas.getContext("2d");

    function changePhoto() {
        if (originalPhoto == null || !originalPhoto.complete ||
            originalPhoto.naturalWidth == 0) {
            return;
        }

        let width = originalPhoto.naturalWidth;
        let height = originalPhoto.naturalHeight;

        let zoom = photoZoom.value / 100;
        let size = Math.min(width, height) / zoom;

        let centerX = width / 2;
        let centerY = height / 2;

        if (faceX != null && faceY != null) {
            centerX = faceX;
            centerY = faceY;
        }

        let x = photoX.value / 100 * (width - size) / 2;
        let y = photoY.value / 100 * (height - size) / 2;

        let left = centerX - size / 2 + x;
        let top = centerY - size / 2 + y;

        left = Math.max(0, Math.min(left, width - size));
        top = Math.max(0, Math.min(top, height - size));

        ctx.clearRect(0, 0, 400, 400);
        ctx.drawImage(originalPhoto, left, top, size, size, 0, 0, 400, 400);

        let result = canvas.toDataURL("image/png");

        photoEdit.src = result;
        myPhoto.src = result;
        friendPhoto.src = result;
        chatPhoto.src = result;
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


    /* 원본 사진 불러오기 */
    function loadPhoto(src) {
        let image = new Image();
        originalPhoto = image;

        image.onload = function() {
            if (originalPhoto == image) {
                changePhoto();
            }
        };

        image.onerror = function() {
            alert("이미지를 불러올 수 없습니다.");
        };

        image.src = src;
    }


    /* 이미지 업로드 */
    photoInput.addEventListener("change", function() {
        let file = photoInput.files[0];

        if (file) {
            if (!file.type.startsWith("image/")) {
                alert("이미지 파일을 선택해주세요.");
                return;
            }

            let reader = new FileReader();

            reader.onload = function() {
                faceX = null;
                faceY = null;

                photoZoom.value = 100;
                photoX.value = 0;
                photoY.value = 0;

                loadPhoto(reader.result);
            };

            reader.readAsDataURL(file);
        }
    });


    /* 얼굴 중심 자동 맞춤 */
    let faceButton = document.querySelector("#faceButton");
    let faceDetector = null;

    faceButton.addEventListener("click", async function() {
        if (originalPhoto == null || !originalPhoto.complete ||
            originalPhoto.naturalWidth == 0) {
            alert("사진을 먼저 불러와 주세요.");
            return;
        }

        faceButton.disabled = true;
        faceButton.textContent = "얼굴 찾는 중...";

        try {
            if (faceDetector == null) {
                let mediapipe = await import(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/vision_bundle.mjs"
                );

                let vision = await mediapipe.FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm"
                );

                faceDetector = await mediapipe.FaceDetector.createFromOptions(
                    vision,
                    {
                        baseOptions: {
                            modelAssetPath:
                                "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
                            delegate: "CPU"
                        },
                        runningMode: "IMAGE",
                        minDetectionConfidence: 0.5
                    }
                );
            }

            let result = faceDetector.detect(originalPhoto);

            if (result.detections.length == 0) {
                alert("얼굴을 찾지 못했습니다. 직접 위치를 조정해주세요.");
                return;
            }

            /* 여러 얼굴 중 가장 큰 얼굴 선택 */
            let face = result.detections[0];

            for (let i = 1; i < result.detections.length; i++) {
                let current = result.detections[i];

                let faceSize = face.boundingBox.width *
                               face.boundingBox.height;

                let currentSize = current.boundingBox.width *
                                  current.boundingBox.height;

                if (currentSize > faceSize) {
                    face = current;
                }
            }

            let box = face.boundingBox;

            faceX = box.originX + box.width / 2;
            faceY = box.originY + box.height / 2;

            let width = originalPhoto.naturalWidth;
            let height = originalPhoto.naturalHeight;

            faceX = Math.max(0, Math.min(faceX, width));
            faceY = Math.max(0, Math.min(faceY, height));

            /* 얼굴 위치와 크기에 맞춰 확대 비율 계산 */
            let space = Math.min(
                faceX, width - faceX,
                faceY, height - faceY
            );

            let zoomPosition = Math.min(width, height) /
                               (2 * Math.max(1, space));

            let zoomSize = Math.min(width, height) /
                           (Math.max(box.width, box.height) * 1.8);

            let zoom = Math.max(1, zoomPosition, zoomSize);

            photoZoom.value = Math.min(200, Math.ceil(zoom * 10) * 10);
            photoX.value = 0;
            photoY.value = 0;

            changePhoto();

        } catch (error) {
            console.error(error);
            alert("얼굴 자동 맞춤을 실행할 수 없습니다. 인터넷 연결을 확인해주세요.");
        } finally {
            faceButton.disabled = false;
            faceButton.textContent = "얼굴 중심 자동 맞춤";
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

        photoZoom.value = 100;
        photoX.value = 0;
        photoY.value = 0;

        faceX = null;
        faceY = null;

        loadPhoto("image/jungwoo.jpeg");
    });


    /* 이미지 저장 */
    let saveButton = document.querySelector("#saveButton");

    saveButton.addEventListener("click", function() {
        if (originalPhoto == null || !originalPhoto.complete ||
            originalPhoto.naturalWidth == 0) {
            alert("저장할 사진이 없습니다.");
            return;
        }

        changePhoto();

        let link = document.createElement("a");
        link.download = "PSAGAK_profile.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    });


    /* 기본 사진 */
    loadPhoto("image/jungwoo.jpeg");

};
