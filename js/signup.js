const SUPABASE_URL = "https://apklfijqqnzonzeyvfje.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFwa2xmaWpxcW56b256ZXl2ZmplIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE3NTAzNDAsImV4cCI6MjA5NzMyNjM0MH0._jroQuX-7SGVxs_0mOQtltdmYAcvhZzQ1nEqnTGoR-Y";
const supabaseClient = window.supabase?.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const signupForm = document.querySelector("#signupForm");
const nameInput = document.querySelector("#name");
const phoneInput = document.querySelector("#phone");
const phoneMessage = document.querySelector("#phoneMessage");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const passwordConfirmInput = document.querySelector("#passwordConfirm");
const passwordMessage = document.querySelector("#passwordMessage");
const signupNote = document.querySelector("#signupNote");
const signupSubmit = document.querySelector("#signupSubmit");
const togglePassword = document.querySelector("#togglePassword");
const togglePasswordConfirm = document.querySelector("#togglePasswordConfirm");
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

function setMessage(element, message, type = "") {
  element.textContent = message;
  element.className = type ? `form-message ${type}` : "form-message";
}

function togglePasswordInput(input, button) {
  const isPassword = input.type === "password";
  input.type = isPassword ? "text" : "password";
  button.textContent = isPassword ? "숨김" : "보기";
}

function validatePassword() {
  if (!passwordInput.value) {
    setMessage(passwordMessage, "");
    return false;
  }

  if (!passwordPattern.test(passwordInput.value)) {
    setMessage(passwordMessage, "비밀번호는 대문자, 소문자, 숫자, 특수문자를 모두 포함해 8자 이상이어야 합니다.", "error");
    return false;
  }

  if (passwordConfirmInput.value && passwordInput.value !== passwordConfirmInput.value) {
    setMessage(passwordMessage, "비밀번호가 일치하지 않습니다.", "error");
    return false;
  }

  if (passwordConfirmInput.value) {
    setMessage(passwordMessage, "비밀번호가 일치합니다.", "success");
  } else {
    setMessage(passwordMessage, "사용 가능한 비밀번호입니다.", "success");
  }

  return true;
}

async function checkEmailExists(email) {
  const { data, error } = await supabaseClient.rpc("email_exists", {
    lookup_email: email,
  });

  if (error) {
    throw new Error("이메일 중복 확인 설정이 필요합니다. Supabase SQL을 먼저 실행해주세요.");
  }

  return Boolean(data);
}

async function saveProfile(userId, profile) {
  const { error } = await supabaseClient
    .from("profiles")
    .upsert({
      id: userId,
      ...profile,
    });

  if (error) {
    throw new Error("회원 정보 저장에 실패했습니다.");
  }
}

togglePassword?.addEventListener("click", () => togglePasswordInput(passwordInput, togglePassword));
togglePasswordConfirm?.addEventListener("click", () => togglePasswordInput(passwordConfirmInput, togglePasswordConfirm));
passwordInput?.addEventListener("input", validatePassword);
passwordConfirmInput?.addEventListener("input", validatePassword);

signupForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!supabaseClient) {
    signupNote.textContent = "회원가입 기능을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.";
    return;
  }

  const profile = {
    name: nameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim().toLowerCase(),
  };
  const password = passwordInput.value;
  const passwordConfirm = passwordConfirmInput.value;

  if (!profile.name || !profile.phone || !profile.email || !password || !passwordConfirm) {
    signupNote.textContent = "모든 항목을 입력해주세요.";
    return;
  }

  if (!validatePassword() || password !== passwordConfirm) {
    passwordConfirmInput.focus();
    return;
  }

  signupSubmit.disabled = true;
  signupNote.textContent = "이메일 중복을 확인하는 중입니다...";

  try {
    const emailExists = await checkEmailExists(profile.email);

    if (emailExists) {
      signupNote.textContent = "이미 가입된 이메일입니다. 다른 이메일을 사용해주세요.";
      emailInput.focus();
      return;
    }

    signupNote.textContent = "회원가입을 진행하는 중입니다...";

    const { data, error } = await supabaseClient.auth.signUp({
      email: profile.email,
      password,
      options: {
        data: {
          name: profile.name,
          phone: profile.phone,
        },
      },
    });

    if (error) {
      throw error;
    }

    if (!data.session) {
      signupNote.textContent = "회원가입이 완료되었습니다. 이메일 인증 설정이 켜져 있어 자동 로그인은 보류되었습니다.";
      alert("환영합니다");
      return;
    }

    await saveProfile(data.user.id, profile);

    alert("환영합니다");
    window.location.href = "index.html";
  } catch (error) {
    console.error(error);
    signupNote.textContent = error.message || "회원가입에 실패했습니다. 다시 시도해주세요.";
  } finally {
    signupSubmit.disabled = false;
  }
});
phoneInput?.addEventListener("input", (e) => {
  let numbers = e.target.value.replace(/\D/g, "");

  // 최대 11자리
  numbers = numbers.substring(0, 11);

  // 자동 하이픈
  if (numbers.length < 4) {
    e.target.value = numbers;
  } else if (numbers.length < 8) {
    e.target.value =
      numbers.slice(0, 3) +
      "-" +
      numbers.slice(3);
  } else {
    e.target.value =
      numbers.slice(0, 3) +
      "-" +
      numbers.slice(3, 7) +
      "-" +
      numbers.slice(7);
  }

  // 입력 완료 메시지
  if (numbers.length === 11) {
    phoneMessage.textContent = "✓ 전화번호 입력 완료";
    phoneMessage.style.color = "#2563eb";
  } else {
    phoneMessage.textContent = "";
  }
});