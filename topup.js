function shopReady(fn){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fn);else fn();}
// ========================================
// Apps Script API 網址
// ========================================

const API_URL =
    "https://script.google.com/macros/s/AKfycbzoiQXbZQt12Ez_2yz2aQo4guCJwrmggYgGZr2XhB1N0xXXXH7qLUmp4-9xzDhMCvtN/exec";


// ========================================
// 啟動
// ========================================

shopReady(
    function () {

        const token =
            localStorage.getItem("memberToken");

        if (!token) {
            window.location.href = "index.html";
            return;
        }

        setDefaultDateTime();
        bindPaymentMethodEvents();
        document.querySelectorAll(".provider-button").forEach(button => {
            button.addEventListener("click", () => {
                document.getElementById("paymentProvider").value = button.dataset.provider;
                updatePaymentQr();
            });
        });
        updatePaymentQr();
        updatePaymentMethodFields();
        loadPaymentOrder(token);

        document
            .getElementById("submitTopupButton")
            .addEventListener(
                "click",
                submitTopup
            );
    }
);


// ========================================
// 預設日期 / 時間
// ========================================

function setDefaultDateTime() {

    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");

    const dateValue = `${year}-${month}-${day}`;
    const timeValue = `${hours}:${minutes}`;

    document.getElementById("transferDate").value = dateValue;
    document.getElementById("transferTime").value = timeValue;
    document.getElementById("thirdDate").value = dateValue;
    document.getElementById("thirdTime").value = timeValue;
}


// ========================================
// 付款方式切換
// ========================================

function bindPaymentMethodEvents() {

    document
        .querySelectorAll('input[name="paymentMethod"]')
        .forEach(
            radio => {
                radio.addEventListener(
                    "change",
                    updatePaymentMethodFields
                );
            }
        );
}


function updatePaymentQr() {
    const provider = document.getElementById("paymentProvider").value;
    document.querySelectorAll(".provider-button").forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.provider === provider));
    });
    const line = document.getElementById("paymentProvider").value === "LinePay";
    const path = line ? "images/linepay.png" : "images/pxpayplus.png";
    const img = document.getElementById("paymentQr");
    img.src = path; img.alt = (line ? "LINE Pay" : "全支付") + " 收款 QR Code";
    document.getElementById("paymentQrDownload").href = path;
}

function getPaymentMethod() {

    const selected =
        document.querySelector(
            'input[name="paymentMethod"]:checked'
        );

    return selected
        ? selected.value
        : "BankTransfer";
}


function updatePaymentMethodFields() {

    const paymentMethod =
        getPaymentMethod();

    const bankFields =
        document.getElementById(
            "bankTransferFields"
        );

    const thirdFields =
        document.getElementById(
            "thirdPaymentFields"
        );

    const storeFields = document.getElementById("storePaymentFields");

    const help =
        document.getElementById(
            "paymentMethodHelp"
        );

    if (paymentMethod === "ThirdParty") {

        bankFields.classList.add("hidden");
        thirdFields.classList.remove("hidden");
        storeFields.classList.add("hidden");

        help.textContent = "請選擇支付平台，完成付款後填寫交易資料。";

    }
    else if (paymentMethod === "StorePayment") {
        thirdFields.classList.add("hidden");
        bankFields.classList.add("hidden");
        storeFields.classList.remove("hidden");
        help.textContent = "請填寫現場收款人員姓名；送出後仍須等待管理員確認收款並核准。";
    }
    else {

        thirdFields.classList.add("hidden");
        storeFields.classList.add("hidden");
        bankFields.classList.remove("hidden");

       help.innerHTML = `
       請先完成匯款，再填寫下方匯款資料。<br><br>
       <strong>電匯／轉帳資訊</strong><br>
       戶名：日暉池上股份有限公司台東分公司<br>
       往來銀行：彰化銀行西門分行<br>
       銀行代號：009<br>
       帳號：503-601-153-852-00
`;
    }
}


// ========================================
// 取得會員資料
// ========================================

function submitTopup() {

    const token =
        localStorage.getItem(
            "memberToken"
        );

    if (!token) {
        window.location.href = "index.html";
        return;
    }

    const amount =
        document.getElementById(
            "amount"
        ).value.trim();

    const paymentMethod =
        getPaymentMethod();

    const transferDate =
        document.getElementById(
            "transferDate"
        ).value;

    const transferTime =
        document.getElementById(
            "transferTime"
        ).value;

    const bank =
        document.getElementById(
            "bank"
        ).value.trim();

    const accountLast5 =
        document.getElementById(
            "accountLast5"
        ).value.trim();

    const thirdDate =
        document.getElementById(
            "thirdDate"
        ).value;

    const thirdTime =
        document.getElementById(
            "thirdTime"
        ).value;

    const paymentProvider = document.getElementById("paymentProvider").value;
    const transactionId =
        document.getElementById(
            "transactionId"
        ).value.trim();

    const cashierName = document.getElementById("cashierName").value.trim();

    const note =
        document.getElementById(
            "note"
        ).value.trim();

    const message =
        document.getElementById(
            "topupMessage"
        );

    message.textContent = "";

    if (
        !amount ||
        Number(amount) <= 0 ||
        !Number.isInteger(Number(amount))
    ) {
        message.textContent =
            "請輸入正確的付款金額";
        return;
    }



    if (paymentMethod === "StorePayment") {
        if (!cashierName) {
            message.textContent = "請輸入現場收款人員姓名";
            return;
        }
    }
    else if (paymentMethod === "ThirdParty") {

        if (!thirdDate) {
            message.textContent =
                "請選擇付款日期";
            return;
        }

        if (!thirdTime) {
            message.textContent =
                "請選擇付款時間";
            return;
        }

        if (!transactionId || transactionId.length > 80) {
            message.textContent =
                "請輸入付款交易序號";
            return;
        }
    }
    else {

        if (!transferDate) {
            message.textContent =
                "請選擇匯款日期";
            return;
        }

        if (!transferTime) {
            message.textContent =
                "請選擇匯款時間";
            return;
        }

        if (!bank) {
            message.textContent =
                "請輸入匯款銀行";
            return;
        }

        if (!/^\d{5}$/.test(accountLast5)) {
            message.textContent =
                "請輸入5位數字的匯款帳號後五碼";
            return;
        }
    }

    showConfirmModal({
        token,
        amount,
        paymentMethod,
        transferDate,
        transferTime,
        bank,
        accountLast5,
        thirdDate,
        thirdTime,
        paymentProvider,
        transactionId,
        cashierName,
        note
    });
}


// ========================================
// 真正送出付款申請
// ========================================

async function sendTopupRequest(formData) {

    setLoading(true);

    const button =
        document.getElementById(
            "submitTopupButton"
        );

    button.disabled = true;

    try {

        const response =
            await fetch(
                API_URL,
                {
                    method: "POST",
                    headers: {
                        "Content-Type":
                            "text/plain;charset=utf-8"
                    },
                    body:
                        JSON.stringify({
                            action:
                                "submitPayment",
                            token:
                                formData.token,
                            orderId: new URLSearchParams(location.search).get("orderId"),
                            paymentMethod:
                                formData.paymentMethod,
                            transferDate:
                                formData.paymentMethod === "BankTransfer"
                                    ? formData.transferDate
                                    : "",
                            transferTime:
                                formData.paymentMethod === "BankTransfer"
                                    ? formData.transferTime
                                    : "",
                            bank:
                                formData.paymentMethod === "BankTransfer"
                                    ? formData.bank
                                    : "",
                            accountLast5:
                                formData.paymentMethod === "BankTransfer"
                                    ? formData.accountLast5
                                    : "",
                            thirdDate:
                                formData.paymentMethod === "ThirdParty"
                                    ? formData.thirdDate
                                    : "",
                            thirdTime:
                                formData.paymentMethod === "ThirdParty"
                                    ? formData.thirdTime
                                    : "",
                            paymentProvider: formData.paymentMethod === "ThirdParty" ? formData.paymentProvider : "",
                            transactionId:
                                formData.paymentMethod === "ThirdParty"
                                    ? formData.transactionId
                                    : "",
                            cashierName:
                                formData.paymentMethod === "StorePayment" ? formData.cashierName : "",
                            note:
                                formData.note
                        })
                }
            );

        const data =
            await response.json();

        if (!data.success) {

            document.getElementById(
                "topupMessage"
            ).textContent =
                data.message ||
                "付款申請失敗";

            return;
        }

        alert("付款資料已送出，等待確認");
        location.href = "order-detail.html?orderId=" + encodeURIComponent(new URLSearchParams(location.search).get("orderId"));
    }
    catch (error) {

        console.error(
            "送出付款申請失敗：",
            error
        );

        document.getElementById(
            "topupMessage"
        ).textContent =
            "無法連線到會員系統，請稍後再試";
    }
    finally {

        setLoading(false);
        button.disabled = false;
    }
}


// ========================================
// 付款申請確認視窗
// ========================================

function showConfirmModal(formData) {

    const modal =
        document.createElement(
            "div"
        );

    modal.className =
        "topup-success-modal";

    const isThirdParty =
        formData.paymentMethod === "ThirdParty";

    const detailHtml =
        formData.paymentMethod === "StorePayment"
            ? `<div class="confirm-row"><span>付款方式</span><strong>現場商店付款</strong></div>
               <div class="confirm-row"><span>現場收款人員</span><strong>${escapeHtml(formData.cashierName)}</strong></div>`
            : isThirdParty
            ? `
                <div class="confirm-row">
                    <span>付款方式</span>
                    <strong>${formData.paymentProvider === "LinePay" ? "LINE Pay" : "全支付"}</strong>
                </div>

                <div class="confirm-row">
                    <span>付款日期</span>
                    <strong>
                        ${escapeHtml(
                            formatTransferDate(
                                formData.thirdDate
                            )
                        )}
                    </strong>
                </div>

                <div class="confirm-row">
                    <span>付款時間</span>
                    <strong>
                        ${escapeHtml(
                            formatTransferTime(
                                formData.thirdTime
                            )
                        )}
                    </strong>
                </div>

                <div class="confirm-row">
                    <span>交易序號</span>
                    <strong>
                        ${escapeHtml(
                            formData.transactionId
                        )}
                    </strong>
                </div>
              `
            : `
                <div class="confirm-row">
                    <span>付款方式</span>
                    <strong>銀行匯款</strong>
                </div>

                <div class="confirm-row">
                    <span>匯款日期</span>
                    <strong>
                        ${escapeHtml(
                            formatTransferDate(
                                formData.transferDate
                            )
                        )}
                    </strong>
                </div>

                <div class="confirm-row">
                    <span>匯款時間</span>
                    <strong>
                        ${escapeHtml(
                            formatTransferTime(
                                formData.transferTime
                            )
                        )}
                    </strong>
                </div>

                <div class="confirm-row">
                    <span>匯款銀行</span>
                    <strong>
                        ${escapeHtml(
                            formData.bank
                        )}
                    </strong>
                </div>

                <div class="confirm-row">
                    <span>帳號後五碼</span>
                    <strong>
                        ${escapeHtml(
                            formData.accountLast5
                        )}
                    </strong>
                </div>
              `;

    modal.innerHTML = `
        <div class="topup-success-box">

            <div class="topup-success-title">
                確認送出付款申請
            </div>

            <div class="topup-confirm-text">

                <div class="confirm-question">
                    確定要送出這筆付款申請嗎？
                </div>

                <div class="confirm-row">
                    <span>付款金額</span>
                    <strong>
                        ${formatMoney(formData.amount)}
                    </strong>
                </div>

                ${detailHtml}

                ${
                    formData.note
                        ? `
                            <div class="confirm-row">
                                <span>備註</span>
                                <strong>
                                    ${escapeHtml(formData.note)}
                                </strong>
                            </div>
                          `
                        : ""
                }

            </div>

            <div class="confirm-buttons">

                <button
                    class="confirm-cancel-button"
                    id="confirmCancelButton"
                >
                    取消
                </button>

                <button
                    class="primary-button"
                    id="confirmSubmitButton"
                >
                    確定送出
                </button>

            </div>

        </div>
    `;

    document.body.appendChild(
        modal
    );

    document
        .getElementById(
            "confirmCancelButton"
        )
        .addEventListener(
            "click",
            function () {
                modal.remove();
            }
        );

    document
        .getElementById(
            "confirmSubmitButton"
        )
        .addEventListener(
            "click",
            function () {
                modal.remove();
                sendTopupRequest(formData);
            }
        );
}


// ========================================
// 付款成功視窗
// ========================================

function showSuccessModal(requestId) {

    const modal =
        document.createElement(
            "div"
        );

    modal.className =
        "topup-success-modal";

    modal.innerHTML = `
        <div class="topup-success-box">

            <div class="topup-success-icon">
                ✓
            </div>

            <div class="topup-success-title">
                付款申請已送出
            </div>

            <div class="topup-success-text">

                <div class="success-label">
                    申請編號
                </div>

                <div class="success-request-id">
                    ${escapeHtml(requestId)}
                </div>

                <div class="success-label success-status-label">
                    目前狀態
                </div>

                <div class="success-status">
                    ⏳ 等待確認
                </div>

            </div>

            <button
                class="primary-button"
                id="successModalButton"
            >
                確定
            </button>

        </div>
    `;

    document.body.appendChild(
        modal
    );

    document
        .getElementById(
            "successModalButton"
        )
        .addEventListener(
            "click",
            function () {
                modal.remove();
            }
        );
}


// ========================================
// 付款方式
// ========================================

function normalizePaymentMethod(value) {

    const method =
        String(value || "")
            .trim();

    // 舊資料沒有 PaymentMethod，視為銀行匯款
    if (!method) {
        return "BankTransfer";
    }

    return method;
}


// ========================================
// 狀態文字
// ========================================

function getStatusText(status) {

    switch (
        String(status)
            .toLowerCase()
    ) {
        case "pending":
            return "⏳ 等待確認";

        case "approved":
            return "✓ 已入帳";

        case "rejected":
            return "✕ 已拒絕";

        default:
            return status || "未知";
    }
}


// ========================================
// 狀態 CSS
// ========================================

function getStatusClass(status) {

    switch (
        String(status)
            .toLowerCase()
    ) {
        case "pending":
            return "topup-status pending";

        case "approved":
            return "topup-status approved";

        case "rejected":
            return "topup-status rejected";

        default:
            return "topup-status";
    }
}


// ========================================
// HTML 安全處理
// ========================================

function escapeHtml(value) {

    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


// ========================================
// 金額格式
// ========================================

function formatMoney(amount) {

    return "$" +
        Number(amount || 0)
            .toLocaleString("zh-TW");
}


// ========================================
// 日期格式
// ========================================

function formatTransferDate(value) {

    if (!value) {
        return "--";
    }

    const date =
        new Date(value);

    if (!isNaN(date.getTime())) {

        return (
            date.getFullYear() +
            "/" +
            String(
                date.getMonth() + 1
            ).padStart(2, "0") +
            "/" +
            String(
                date.getDate()
            ).padStart(2, "0")
        );
    }

    return String(value);
}


// ========================================
// 時間格式
// ========================================

function formatTransferTime(value) {

    if (!value) {
        return "--";
    }

    const date =
        new Date(value);

    if (
        !isNaN(date.getTime()) &&
        date.getFullYear() <= 1900
    ) {

        return (
            String(
                date.getHours()
            ).padStart(2, "0") +
            ":" +
            String(
                date.getMinutes()
            ).padStart(2, "0")
        );
    }

    const match =
        String(value).match(
            /^(\d{1,2}):(\d{2})/
        );

    if (match) {

        return (
            String(
                match[1]
            ).padStart(2, "0") +
            ":" +
            match[2]
        );
    }

    return String(value);
}


// ========================================
// Loading
// ========================================

function setLoading(show) {

    const loading =
        document.getElementById(
            "loading"
        );

    if (show) {
        loading.classList.remove("hidden");
    }
    else {
        loading.classList.add("hidden");
    }
}


async function loadPaymentOrder(token) {
 const button=document.getElementById('submitTopupButton'); button.disabled=true;
 const orderId=new URLSearchParams(location.search).get('orderId');
 try { if(!orderId) {location.href='orders.html';return;}
 const r=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'paymentOrder',token,orderId})});
 const d=await r.json(); if(!d.success) throw Error(d.message);
 document.getElementById('paymentOrderId').textContent=d.order.orderId;
 document.getElementById('amount').value=d.order.totalAmount;
 if(!['Unpaid','Rejected'].includes(d.order.status)) throw Error('此訂單目前不可提交付款資料');
 button.disabled=false;
 }catch(e){document.getElementById('topupMessage').textContent=e.message;}
}
