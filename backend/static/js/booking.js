(() => {
    const form = document.getElementById("booking-form");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        const name = form.name.value.trim();
        const phone = form.phone.value.trim();
        const courseType = form.course_type.value;
        const preferredTime = form.preferred_time.value;

        const nameOk = /^[A-Za-z .'-]{2,100}$/.test(name);
        const phoneOk = /^[6-9]\d{9}$/.test(phone);

        if (!nameOk || !phoneOk || !courseType || !preferredTime) {
            e.preventDefault();
            alert("Please fill valid booking details.");
        }
    });
})();
