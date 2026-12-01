(() => {
  const grid = document.getElementById("favoriteGrid");
  const sellingOnly = document.getElementById("favoriteSellingOnly");
  function render() {
    const profile = getProfile();
    document.getElementById("favoriteProfileName").textContent = profile.nickname;
    document.getElementById("favoriteProfileDepartment").textContent = profile.college + "\n" + profile.dept;
    const favorites = getProducts().filter((book) => isFavorite(book.id));
    const filtered = favorites.filter((book) => !sellingOnly.checked || book.status === "selling");
    document.getElementById("favoriteCount").textContent = favorites.length;
    grid.innerHTML = filtered.map(cardHTML).join("");
    document.getElementById("noFavorites").hidden = filtered.length > 0;
  }
  sellingOnly.addEventListener("change", render);
  // main.js가 찜 상태를 저장한 다음 목록을 다시 그립니다.
  document.addEventListener("click", (event) => {
    const button = event.target.closest("#favoriteGrid .like-btn");
    if (!button) return;
    const id = button.dataset.productId;
    render();
    const remaining = [...grid.querySelectorAll(".like-btn")].find((item) => item.dataset.productId === id);
    (remaining || grid.querySelector(".like-btn") || sellingOnly).focus();
  });
  window.addEventListener("pageshow", render);
  window.addEventListener("storage", render);
  render();
})();
