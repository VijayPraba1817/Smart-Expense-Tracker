const pieChartCanvas = document.getElementById("pieChart");
const barChartCanvas = document.getElementById("barChart");
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let pieChart, barChart;

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");
const list = document.getElementById("transactionList");
const monthFilter = document.getElementById("monthFilter");

function populateMonths(){
  monthFilter.innerHTML=`<option value="all">All Months</option>`;
  const months=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  months.forEach((m,i)=>{
    monthFilter.innerHTML+=`<option value="${i}">${m}</option>`;
  });
}
populateMonths();

function addTransaction(){
  const desc = description.value;
  const amt = parseFloat(amount.value);
  const typeVal = type.value;
  const cat = category.value;
  const dateVal = date.value;

  if(!desc || !amt || !dateVal) return alert("Fill all fields");

  transactions.push({id:Date.now(),desc,amt,type:typeVal,cat,date:dateVal});
  localStorage.setItem("transactions",JSON.stringify(transactions));

  description.value="";
  amount.value="";
  date.value="";
  updateUI();
}

function deleteTransaction(id){
  transactions = transactions.filter(t=>t.id!==id);
  localStorage.setItem("transactions",JSON.stringify(transactions));
  updateUI();
}

function updateUI(){
  list.innerHTML="";
  let income=0,expense=0;
  let categoryData={};

  const filter = monthFilter.value;

  const filtered = transactions.filter(t=>{
    if(filter==="all") return true;
    return new Date(t.date).getMonth()==filter;
  });

  filtered.forEach(t=>{
    list.innerHTML+=`
      <li>
        ${t.desc} - ₹${t.amt}
        <button onclick="deleteTransaction(${t.id})">X</button>
      </li>`;

    if(t.type==="income") income+=t.amt;
    else{
      expense+=t.amt;
      categoryData[t.cat]=(categoryData[t.cat]||0)+t.amt;
    }
  });

  totalIncome.innerText="₹"+income;
  totalExpense.innerText="₹"+expense;
  balance.innerText="₹"+(income-expense);

  updateCharts(categoryData,income,expense);
}

function updateCharts(categoryData,income,expense){
  if(pieChart) pieChart.destroy();
  if(barChart) barChart.destroy();

  pieChart = new Chart(pieChartCanvas, {
    type:"pie",
    data:{labels:Object.keys(categoryData),
      datasets:[{data:Object.values(categoryData)}]}
  });

  barChart = new Chart(barChartCanvas,{
    type:"bar",
    data:{labels:["Income","Expense"],
      datasets:[{data:[income,expense]}]}
  });
}

function exportCSV(){
  let csv="Description,Amount,Type,Category,Date\n";
  transactions.forEach(t=>{
    csv+=`${t.desc},${t.amt},${t.type},${t.cat},${t.date}\n`;
  });

  const blob=new Blob([csv],{type:"text/csv"});
  const link=document.createElement("a");
  link.href=URL.createObjectURL(blob);
  link.download="report.csv";
  link.click();
}

function downloadPDF(){
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.text("Expense Report",20,20);
  let y=30;
  transactions.forEach(t=>{
    doc.text(`${t.desc} - ₹${t.amt}`,20,y);
    y+=10;
  });
  doc.save("report.pdf");
}

themeToggle.onclick=()=>document.body.classList.toggle("light");
monthFilter.onchange=updateUI;

updateUI();