(() => {
  const params = new URLSearchParams(location.search);
  const book = getProduct(params.get("id"));
  if (!book) {
    document.getElementById("completeMissing").hidden = false;
    return;
  }
  if (params.get("edited") === "1") {
    document.getElementById("completeTitle").textContent = "판매글이 수정됐어요";
    document.title = "판매글 수정 완료 - 슝책마켓";
  }
  document.getElementById("completeImage").src = productImages(book, IMG)[0];
  document.getElementById("completeBookTitle").textContent = book.title;
  document.getElementById("completePrice").textContent = won(book.price);
  document.getElementById("completeMeta").textContent = book.dept + " · " + book.place;
  const badge = document.querySelector(".complete-preview .badge");
  badge.textContent = STATUS[book.status];
  badge.className = "badge " + book.status;
  document.getElementById("viewCompletedProduct").href = "detail.html?id=" + encodeURIComponent(book.id);
  document.getElementById("completePanel").hidden = false;
})();
