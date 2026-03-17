// Seleciona os elementos do formulário.
const form = document.querySelector("form")
const amount = document.getElementById('amount')
const expense = document.getElementById("expense")
const category = document.getElementById("category")
const expenseDate = document.getElementById("expenseDate")

// Seleciona os elementos da lista.
const expenseList = document.querySelector("ul")
const totalSpentEl = document.getElementById("totalSpent")
const expensesQuantity = document.querySelector("aside header p span")
const advanceDisplay = document.getElementById("advanceDisplay")
const balanceEl = document.getElementById("balance")
const balanceItem = document.getElementById("balanceItem")

// Seleciona elementos de adiantamento
const advanceInput = document.getElementById('advanceAmount')
const setAdvanceBtn = document.getElementById('setAdvanceBtn')

// Seleciona os elementos de imagem do gasto específico
const receiptInput = document.getElementById('receipt')
const imagePreview = document.getElementById('image-preview')
const previewImg = document.querySelector('.preview-img')
const uploadLabel = document.querySelector('.upload-label span')

// Seleciona elementos de comprovantes gerais
const generalReceiptsInput = document.getElementById('generalReceipts')
const generalPreviews = document.getElementById('general-previews')
const generalUploadLabel = document.querySelector('.general-upload-label span')

// Seleciona o botão de PDF e loading
const generatePDFBtn = document.getElementById('generatePDF')
const loadingOverlay = document.getElementById('loadingOverlay')

// Seleciona o modal
const imageModal = document.getElementById('imageModal')
const modalImage = document.querySelector('.modal-image')
const closeModal = document.querySelector('.close-modal')

// Fallback para ícone do PDF
const pdfIcon = document.querySelector('.pdf-icon')
if (pdfIcon) {
    pdfIcon.onerror = function() {
        this.onerror = null
        this.style.display = 'none'
        
        const fallbackPdfIcon = document.createElement('span')
        fallbackPdfIcon.className = 'pdf-fallback'
        fallbackPdfIcon.textContent = '📄'
        
        this.parentNode.insertBefore(fallbackPdfIcon, this)
        this.parentNode.classList.add('has-fallback')
    }
}

// Variável para armazenar a imagem do gasto específico
let currentImageBase64 = null

// Array para armazenar os comprovantes gerais
let generalReceipts = []

// Array para armazenar todas as despesas
let expenses = []

// Valor do adiantamento
let advanceValue = 1000.00

// Define a data máxima como hoje
if (expenseDate) {
    const today = new Date().toISOString().split('T')[0]
    expenseDate.setAttribute('max', today)
}

// Atualiza display do adiantamento
function updateAdvanceDisplay() {
    advanceDisplay.textContent = formatCurrencyBRL(advanceValue)
    updateBalance()
}

// Formata valor para número
function parseCurrency(value) {
    return parseFloat(value.replace('R$', '')
        .replace(/\./g, '')
        .replace(',', '.')
        .trim())
}

// Atualiza saldo
function updateBalance() {
    let total = 0
    expenses.forEach(exp => {
        total += parseCurrency(exp.amount)
    })
    
    totalSpentEl.textContent = formatCurrencyBRL(total)
    
    const balance = advanceValue - total
    balanceEl.textContent = formatCurrencyBRL(Math.abs(balance))
    
    if (balance >= 0) {
        balanceEl.style.color = '#1f8459'
        balanceItem.querySelector('small').textContent = 'Saldo a devolver:'
    } else {
        balanceEl.style.color = '#dc3545'
        balanceItem.querySelector('small').textContent = 'Saldo a receber:'
    }
    
    expensesQuantity.textContent = `${expenses.length} ${expenses.length > 1 ? 'gastos' : 'gasto'}`
}

// Evento para definir adiantamento
if (setAdvanceBtn) {
    setAdvanceBtn.addEventListener('click', () => {
        const value = advanceInput.value.replace(/\D/g, "")
        if (value) {
            advanceValue = Number(value) / 100
            updateAdvanceDisplay()
        }
    })
}

// Formata input do adiantamento
advanceInput.oninput = () => {
    let value = advanceInput.value.replace(/\D/g, "")
    value = Number(value) / 100
    advanceInput.value = formatCurrencyBRL(value)
}

// Captura o evento de input para formatar o valor.
amount.oninput = () => {
    let value = amount.value.replace(/\D/g, "")
    value = Number(value) / 100
    amount.value = formatCurrencyBRL(value)
}

function formatCurrencyBRL(value) {
    return value.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    })
}

// Função para formatar data
function formatDate(dateString) {
    const date = new Date(dateString)
    return date.toLocaleDateString('pt-BR')
}

// Função para mostrar imagem no modal
function showImageInModal(imageSrc) {
    if (modalImage && imageModal) {
        modalImage.src = imageSrc
        imageModal.classList.add('show')
    }
}

// Fecha modal
if (closeModal) {
    closeModal.addEventListener('click', () => {
        imageModal.classList.remove('show')
    })
}

// Fecha modal ao clicar fora
imageModal.addEventListener('click', (e) => {
    if (e.target === imageModal) {
        imageModal.classList.remove('show')
    }
})

// ========== FUNÇÕES PARA O GASTO ESPECÍFICO ==========

// Função para limpar preview da imagem do gasto específico
function clearImagePreview() {
    if (receiptInput) receiptInput.value = ''
    if (imagePreview) imagePreview.classList.add('hidden')
    if (uploadLabel) uploadLabel.textContent = 'Clique para selecionar uma imagem'
    if (previewImg) previewImg.src = ''
    currentImageBase64 = null
}

window.clearImagePreview = clearImagePreview

// Preview da imagem do gasto específico
if (receiptInput) {
    receiptInput.addEventListener('change', function(event) {
        const file = event.target.files[0]
        
        if (file) {
            if (!file.type.startsWith('image/')) {
                alert('Por favor, selecione apenas arquivos de imagem.')
                receiptInput.value = ''
                return
            }
            
            if (file.size > 5 * 1024 * 1024) {
                alert('A imagem deve ter no máximo 5MB.')
                receiptInput.value = ''
                return
            }
            
            const reader = new FileReader()
            
            reader.onload = function(e) {
                currentImageBase64 = e.target.result
                if (previewImg) previewImg.src = currentImageBase64
                if (imagePreview) imagePreview.classList.remove('hidden')
                if (uploadLabel) uploadLabel.textContent = file.name
            }
            
            reader.readAsDataURL(file)
        }
    })
}

// ========== FUNÇÕES PARA OS COMPROVANTES GERAIS ==========

// Função para limpar previews dos comprovantes gerais
function clearGeneralPreviews() {
    if (generalPreviews) generalPreviews.innerHTML = ''
    if (generalReceiptsInput) generalReceiptsInput.value = ''
    if (generalUploadLabel) generalUploadLabel.textContent = 'Clique para selecionar múltiplos comprovantes'
    generalReceipts = []
}

// Função para criar preview de comprovante geral
function createGeneralPreviewItem(imageSrc, index) {
    const previewItem = document.createElement('div')
    previewItem.className = 'general-preview-item'
    previewItem.dataset.index = index
    
    const img = document.createElement('img')
    img.src = imageSrc
    img.alt = 'Preview'
    
    const removeBtn = document.createElement('button')
    removeBtn.className = 'remove-image'
    removeBtn.innerHTML = '×'
    removeBtn.onclick = function(e) {
        e.stopPropagation()
        removeGeneralImage(index)
    }
    
    previewItem.appendChild(img)
    previewItem.appendChild(removeBtn)
    
    // Clique para ver imagem ampliada
    previewItem.addEventListener('click', function(e) {
        if (e.target !== removeBtn) {
            showImageInModal(imageSrc)
        }
    })
    
    generalPreviews.appendChild(previewItem)
}

// Função para remover imagem geral específica
function removeGeneralImage(index) {
    generalReceipts.splice(index, 1)
    
    // Recria todos os previews
    generalPreviews.innerHTML = ''
    generalReceipts.forEach((src, i) => {
        createGeneralPreviewItem(src, i)
    })
    
    // Atualiza texto do label
    if (generalReceipts.length === 0) {
        generalUploadLabel.textContent = 'Clique para selecionar múltiplos comprovantes'
        generalReceiptsInput.value = ''
    } else {
        generalUploadLabel.textContent = `${generalReceipts.length} comprovante(s) selecionado(s)`
    }
}

// Preview dos comprovantes gerais
if (generalReceiptsInput) {
    generalReceiptsInput.addEventListener('change', function(event) {
        const files = Array.from(event.target.files)
        
        if (files.length > 0) {
            // Processa cada arquivo
            files.forEach((file, index) => {
                if (!file.type.startsWith('image/')) {
                    alert(`Arquivo "${file.name}" não é uma imagem.`)
                    return
                }
                
                if (file.size > 5 * 1024 * 1024) {
                    alert(`Arquivo "${file.name}" tem mais de 5MB.`)
                    return
                }
                
                const reader = new FileReader()
                
                reader.onload = function(e) {
                    // Salva a imagem em base64
                    generalReceipts.push(e.target.result)
                    
                    // Cria preview
                    createGeneralPreviewItem(e.target.result, generalReceipts.length - 1)
                    
                    // Atualiza texto do label
                    generalUploadLabel.textContent = `${generalReceipts.length} comprovante(s) selecionado(s)`
                }
                
                reader.readAsDataURL(file)
            })
        }
    })
}

// ========== FUNÇÕES DO FORMULÁRIO ==========

// Captura o evento de submit do formulário
form.onsubmit = (event) => {
    event.preventDefault()

    if (!expense.value || !category.value || !amount.value || !expenseDate.value) {
        alert('Por favor, preencha todos os campos obrigatórios.')
        return
    }

    const newExpense = {
        id: new Date().getTime(),
        expense: expense.value,
        category_id: category.value,
        category_name: category.options[category.selectedIndex].text,
        amount: amount.value,
        date: expenseDate.value,
        receipt: currentImageBase64, // Apenas uma imagem por gasto
        created_at: new Date(),
    }

    expenses.push(newExpense)
    expenseAdd(newExpense)
}

// Adiciona um novo item na lista
function expenseAdd(newExpense) {
    try {
        const expenseItem = document.createElement("li")
        expenseItem.classList.add("expense")
        expenseItem.setAttribute('data-id', newExpense.id)

        // Cria o ícone da categoria com fallback
        const expenseIcon = document.createElement("img")
        const iconPath = `img/${newExpense.category_id}.svg`
        
        expenseIcon.setAttribute("src", iconPath)
        expenseIcon.setAttribute("alt", newExpense.category_name)
        
        expenseIcon.onerror = function() {
            this.onerror = null
            this.style.display = 'none'
            
            const fallbackIcon = document.createElement('span')
            fallbackIcon.className = 'category-fallback'
            
            const emojiMap = {
                'food': '🍔',
                'accommodation': '🏨',
                'fuel': '⛽',
                'toll': '🛣️',
                'transport': '🚗',
                'others': '📦'
            }
            
            fallbackIcon.textContent = emojiMap[newExpense.category_id] || '💰'
            this.parentNode.insertBefore(fallbackIcon, this)
        }

        const expenseInfo = document.createElement("div")
        expenseInfo.classList.add("expense-info")

        const expenseName = document.createElement("strong")
        expenseName.textContent = newExpense.expense

        const expenseCategory = document.createElement("span")
        expenseCategory.textContent = `${newExpense.category_name} • ${formatDate(newExpense.date)}`

        expenseInfo.append(expenseName, expenseCategory)

        const expenseAmount = document.createElement("span")
        expenseAmount.classList.add("expense-amount")
        const amountValue = newExpense.amount.replace('R$', '').trim()
        expenseAmount.innerHTML = `<small>R$</small>${amountValue}`

        const actionsContainer = document.createElement("div")
        actionsContainer.classList.add("actions-container")

        // Se tiver imagem do gasto específico, adiciona ícone
        if (newExpense.receipt) {
            const receiptIcon = document.createElement("img")
            receiptIcon.classList.add("receipt-indicator")
            receiptIcon.setAttribute("src", "img/attachment.svg")
            receiptIcon.setAttribute("alt", "Comprovante anexado")
            receiptIcon.setAttribute("title", "Clique para ver o comprovante")
            
            receiptIcon.onerror = function() {
                this.onerror = null
                this.style.display = 'none'
                
                const fallbackDocIcon = document.createElement('span')
                fallbackDocIcon.className = 'document-fallback'
                fallbackDocIcon.textContent = '📄'
                fallbackDocIcon.setAttribute('title', 'Clique para ver o comprovante')
                
                fallbackDocIcon.addEventListener("click", function(e) {
                    e.stopPropagation()
                    showImageInModal(newExpense.receipt)
                })
                
                this.parentNode.insertBefore(fallbackDocIcon, this)
            }
            
            receiptIcon.addEventListener("click", function(e) {
                e.stopPropagation()
                showImageInModal(newExpense.receipt)
            })
            
            actionsContainer.appendChild(receiptIcon)
        }

        // Cria o ícone de remover
        const removeIcon = document.createElement("img")
        removeIcon.classList.add("remove-icon")
        removeIcon.setAttribute("src", "img/remove.svg")
        removeIcon.setAttribute("alt", "remover")
        removeIcon.setAttribute("title", "Remover gasto")

        removeIcon.onerror = function() {
            this.onerror = null
            this.style.display = 'none'
            
            const fallbackRemoveIcon = document.createElement('span')
            fallbackRemoveIcon.className = 'remove-fallback'
            fallbackRemoveIcon.textContent = '❌'
            fallbackRemoveIcon.setAttribute('title', 'Remover gasto')
            
            fallbackRemoveIcon.addEventListener("click", function(e) {
                e.stopPropagation()
                const item = this.closest(".expense")
                const itemId = item.getAttribute('data-id')
                expenses = expenses.filter(exp => exp.id != itemId)
                item.remove()
                updateBalance()
            })
            
            this.parentNode.insertBefore(fallbackRemoveIcon, this)
        }

        actionsContainer.appendChild(removeIcon)

        expenseItem.append(expenseIcon, expenseInfo, expenseAmount, actionsContainer)
        expenseList.append(expenseItem)

        formClear()
        clearImagePreview()
        updateBalance()

    } catch (error) {
        alert("Não foi possível atualizar a lista.")
        console.log(error)
    }
}

// Evento para remover itens da lista
expenseList.addEventListener("click", function(event) {
    if (event.target.classList.contains("remove-icon") || event.target.classList.contains("remove-fallback")) {
        const item = event.target.closest(".expense")
        const itemId = item.getAttribute('data-id')

        expenses = expenses.filter(exp => exp.id != itemId)
        item.remove()
        updateBalance()
    }
})

function formClear() {
    expense.value = ""
    category.value = ""
    amount.value = ""
    expenseDate.value = ""
    expense.focus()
}

// Função para mostrar/ocultar loading
function showLoading(show = true) {
    if (show) {
        loadingOverlay.classList.add('show')
    } else {
        loadingOverlay.classList.remove('show')
    }
}

// ========== FUNÇÃO PARA GERAR PDF ==========

async function generateExpenseReport() {
    if (expenses.length === 0 && generalReceipts.length === 0) {
        alert('Adicione pelo menos um gasto ou comprovante para gerar a prestação de contas.')
        return
    }

    showLoading(true)

    try {
        const { jsPDF } = window.jspdf
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        })

        const pageWidth = pdf.internal.pageSize.getWidth()
        const pageHeight = pdf.internal.pageSize.getHeight()
        const margin = 20
        let yPosition = margin
        let pageCount = 1

        const primaryColor = [31, 132, 89]
        const secondaryColor = [31, 37, 35]
        const lightGray = [240, 245, 243]
        const darkGray = [77, 92, 87]

        // Calcula totais
        let totalSpent = 0
        expenses.forEach(exp => {
            totalSpent += parseCurrency(exp.amount)
        })
        const balance = advanceValue - totalSpent

        const addHeader = () => {
            pdf.setFillColor(...secondaryColor)
            pdf.rect(0, 0, pageWidth, 30, 'F')

            pdf.setTextColor(255, 255, 255)
            pdf.setFontSize(20)
            pdf.setFont('helvetica', 'bold')
            pdf.text('REEMBOLSYS', margin, 18)

            pdf.setFontSize(10)
            pdf.setFont('helvetica', 'normal')
            pdf.text('Prestação de Contas', margin, 25)

            pdf.setFontSize(8)
            pdf.text(`Página ${pageCount}`, pageWidth - margin - 10, 25)

            yPosition = 40
        }

        const addFooter = () => {
            pdf.setFillColor(...lightGray)
            pdf.rect(0, pageHeight - 10, pageWidth, 10, 'F')
            
            pdf.setTextColor(...darkGray)
            pdf.setFontSize(7)
            pdf.setFont('helvetica', 'normal')
            
            const today = new Date()
            const dateStr = today.toLocaleDateString('pt-BR') + ' ' + 
                           today.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
            
            pdf.text(`Documento gerado em: ${dateStr} - Reembolsys v1.0`, margin, pageHeight - 4)
        }

        const addSummary = () => {
            pdf.setFillColor(...primaryColor)
            pdf.rect(margin, yPosition, pageWidth - (margin * 2), 8, 'F')
            
            pdf.setTextColor(255, 255, 255)
            pdf.setFontSize(10)
            pdf.setFont('helvetica', 'bold')
            pdf.text('RESUMO FINANCEIRO', margin + 5, yPosition + 5.5)
            
            yPosition += 15

            const cardWidth = (pageWidth - (margin * 2) - 10) / 3
            
            // Card 1: Valor liberado
            pdf.setFillColor(249, 251, 250)
            pdf.roundedRect(margin, yPosition, cardWidth, 22, 2, 2, 'F')
            pdf.setDrawColor(...primaryColor)
            pdf.setLineWidth(0.2)
            pdf.roundedRect(margin, yPosition, cardWidth, 22, 2, 2, 'S')
            
            pdf.setTextColor(...secondaryColor)
            pdf.setFontSize(7)
            pdf.setFont('helvetica', 'normal')
            pdf.text('VALOR LIBERADO', margin + 5, yPosition + 6)
            
            pdf.setFontSize(11)
            pdf.setFont('helvetica', 'bold')
            pdf.setTextColor(...primaryColor)
            pdf.text(formatCurrencyBRL(advanceValue), margin + 5, yPosition + 17)
            
            // Card 2: Total gasto
            pdf.setFillColor(249, 251, 250)
            pdf.roundedRect(margin + cardWidth + 5, yPosition, cardWidth, 22, 2, 2, 'F')
            pdf.setDrawColor(...primaryColor)
            pdf.roundedRect(margin + cardWidth + 5, yPosition, cardWidth, 22, 2, 2, 'S')
            
            pdf.setTextColor(...secondaryColor)
            pdf.setFontSize(7)
            pdf.setFont('helvetica', 'normal')
            pdf.text('TOTAL GASTO', margin + cardWidth + 10, yPosition + 6)
            
            pdf.setFontSize(11)
            pdf.setFont('helvetica', 'bold')
            pdf.setTextColor(220, 53, 69)
            pdf.text(formatCurrencyBRL(totalSpent), margin + cardWidth + 10, yPosition + 17)
            
            // Card 3: Saldo
            pdf.setFillColor(249, 251, 250)
            pdf.roundedRect(margin + (cardWidth * 2) + 10, yPosition, cardWidth, 22, 2, 2, 'F')
            pdf.setDrawColor(...primaryColor)
            pdf.roundedRect(margin + (cardWidth * 2) + 10, yPosition, cardWidth, 22, 2, 2, 'S')
            
            pdf.setTextColor(...secondaryColor)
            pdf.setFontSize(7)
            pdf.setFont('helvetica', 'normal')
            
            if (balance >= 0) {
                pdf.text('SALDO A DEVOLVER', margin + (cardWidth * 2) + 15, yPosition + 6)
                pdf.setTextColor(...primaryColor)
            } else {
                pdf.text('SALDO A RECEBER', margin + (cardWidth * 2) + 15, yPosition + 6)
                pdf.setTextColor(220, 53, 69)
            }
            
            pdf.setFontSize(11)
            pdf.setFont('helvetica', 'bold')
            pdf.text(formatCurrencyBRL(Math.abs(balance)), margin + (cardWidth * 2) + 15, yPosition + 17)

            yPosition += 32
        }

        const addExpensesTable = async () => {
            if (expenses.length === 0) return
            
            pdf.setFillColor(...primaryColor)
            pdf.rect(margin, yPosition, pageWidth - (margin * 2), 8, 'F')
            
            pdf.setTextColor(255, 255, 255)
            pdf.setFontSize(10)
            pdf.setFont('helvetica', 'bold')
            pdf.text('DETALHAMENTO DOS GASTOS', margin + 5, yPosition + 5.5)
            
            yPosition += 15

            pdf.setFillColor(...lightGray)
            pdf.rect(margin, yPosition, pageWidth - (margin * 2), 7, 'F')
            
            pdf.setTextColor(...secondaryColor)
            pdf.setFontSize(7)
            pdf.setFont('helvetica', 'bold')
            
            pdf.text('#', margin + 3, yPosition + 5)
            pdf.text('DESCRIÇÃO', margin + 12, yPosition + 5)
            pdf.text('CATEGORIA', margin + 70, yPosition + 5)
            pdf.text('DATA', margin + 115, yPosition + 5)
            pdf.text('VALOR', margin + 150, yPosition + 5)

            yPosition += 10

            for (let i = 0; i < expenses.length; i++) {
                const exp = expenses[i]
                
                if (yPosition > pageHeight - 20) {
                    addFooter()
                    pdf.addPage()
                    pageCount++
                    addHeader()
                    yPosition = 50
                }

                if (i % 2 === 0) {
                    pdf.setFillColor(249, 251, 250)
                    pdf.rect(margin, yPosition - 3, pageWidth - (margin * 2), 6, 'F')
                }

                pdf.setTextColor(...secondaryColor)
                pdf.setFontSize(7)
                pdf.setFont('helvetica', 'normal')

                pdf.text((i + 1).toString(), margin + 3, yPosition)

                const desc = exp.expense.length > 25 ? exp.expense.substring(0, 22) + '...' : exp.expense
                pdf.text(desc, margin + 12, yPosition)

                pdf.text(exp.category_name, margin + 70, yPosition)
                pdf.text(formatDate(exp.date), margin + 115, yPosition)

                pdf.setTextColor(220, 53, 69)
                pdf.setFont('helvetica', 'bold')
                pdf.text(exp.amount, margin + 150, yPosition)

                yPosition += 7
            }

            yPosition += 10
        }

        const addReceipts = async () => {
            // Primeiro, adiciona comprovantes dos gastos específicos
            let hasReceipts = false

            for (let i = 0; i < expenses.length; i++) {
                const exp = expenses[i]
                
                if (exp.receipt) {
                    hasReceipts = true
                    
                    if (yPosition > pageHeight - 50) {
                        addFooter()
                        pdf.addPage()
                        pageCount++
                        addHeader()
                        yPosition = 45
                    }

                    pdf.setFillColor(...lightGray)
                    pdf.rect(margin, yPosition - 4, pageWidth - (margin * 2), 8, 'F')
                    
                    pdf.setTextColor(...secondaryColor)
                    pdf.setFontSize(8)
                    pdf.setFont('helvetica', 'bold')
                    pdf.text(`Gasto ${i + 1}: ${exp.expense} - ${formatDate(exp.date)} - ${exp.amount}`, margin + 5, yPosition)
                    
                    yPosition += 12

                    try {
                        const imgProps = pdf.getImageProperties(exp.receipt)
                        const imgWidth = 70
                        const imgHeight = (imgProps.height * imgWidth) / imgProps.width
                        
                        pdf.addImage(exp.receipt, 'JPEG', margin, yPosition, imgWidth, imgHeight)
                        
                        yPosition += imgHeight + 10
                        
                    } catch (error) {
                        console.error('Erro ao adicionar imagem:', error)
                        pdf.setTextColor(220, 53, 69)
                        pdf.setFontSize(7)
                        pdf.text('Erro ao carregar imagem do comprovante', margin + 5, yPosition)
                        yPosition += 8
                    }
                }
            }

            // Depois, adiciona comprovantes gerais
            if (generalReceipts.length > 0) {
                if (yPosition > pageHeight - 50) {
                    addFooter()
                    pdf.addPage()
                    pageCount++
                    addHeader()
                    yPosition = 45
                }

                pdf.setFillColor(...primaryColor)
                pdf.rect(margin, yPosition, pageWidth - (margin * 2), 8, 'F')
                
                pdf.setTextColor(255, 255, 255)
                pdf.setFontSize(10)
                pdf.setFont('helvetica', 'bold')
                pdf.text('COMPROVANTES GERAIS', margin + 5, yPosition + 5.5)
                
                yPosition += 15

                for (let j = 0; j < generalReceipts.length; j++) {
                    const receipt = generalReceipts[j]
                    
                    if (yPosition > pageHeight - 50) {
                        addFooter()
                        pdf.addPage()
                        pageCount++
                        addHeader()
                        yPosition = 45
                        
                        pdf.setFillColor(...primaryColor)
                        pdf.rect(margin, yPosition - 8, pageWidth - (margin * 2), 8, 'F')
                        pdf.setTextColor(255, 255, 255)
                        pdf.setFontSize(10)
                        pdf.setFont('helvetica', 'bold')
                        pdf.text('COMPROVANTES GERAIS (continuação)', margin + 5, yPosition - 2)
                        yPosition += 8
                    }

                    pdf.setFillColor(...lightGray)
                    pdf.rect(margin, yPosition - 4, pageWidth - (margin * 2), 8, 'F')
                    
                    pdf.setTextColor(...secondaryColor)
                    pdf.setFontSize(8)
                    pdf.setFont('helvetica', 'bold')
                    pdf.text(`Comprovante Geral ${j + 1}`, margin + 5, yPosition)
                    
                    yPosition += 12

                    try {
                        const imgProps = pdf.getImageProperties(receipt)
                        const imgWidth = 70
                        const imgHeight = (imgProps.height * imgWidth) / imgProps.width
                        
                        pdf.addImage(receipt, 'JPEG', margin, yPosition, imgWidth, imgHeight)
                        
                        yPosition += imgHeight + 10
                        
                    } catch (error) {
                        console.error('Erro ao adicionar imagem:', error)
                        pdf.setTextColor(220, 53, 69)
                        pdf.setFontSize(7)
                        pdf.text('Erro ao carregar imagem do comprovante', margin + 5, yPosition)
                        yPosition += 8
                    }
                }
            }

            if (!hasReceipts && generalReceipts.length === 0) {
                pdf.setTextColor(...darkGray)
                pdf.setFontSize(8)
                pdf.setFont('helvetica', 'italic')
                pdf.text('Nenhum comprovante foi anexado.', margin + 5, yPosition)
                yPosition += 8
            }
        }

        const addTermsAndSignatures = () => {
            const availableSpace = pageHeight - yPosition - 15
            
            if (availableSpace < 100) {
                addFooter()
                pdf.addPage()
                pageCount++
                addHeader()
                yPosition = 45
            }

            pdf.setDrawColor(...primaryColor)
            pdf.setLineWidth(0.5)
            pdf.line(margin, yPosition, pageWidth - margin, yPosition)
            
            yPosition += 8

            pdf.setTextColor(...primaryColor)
            pdf.setFontSize(12)
            pdf.setFont('helvetica', 'bold')
            pdf.text('TERMO DE RESPONSABILIDADE E PRESTAÇÃO DE CONTAS', margin, yPosition)
            
            yPosition += 10

            pdf.setTextColor(...secondaryColor)
            pdf.setFontSize(9)
            pdf.setFont('helvetica', 'normal')
            
            const terms = [
                'Declaro para os devidos fins que:',
                '',
                '1. Os gastos listados neste documento foram realizados durante viagem a serviço da empresa;',
                '2. Todos os comprovantes anexados são cópias fiéis dos documentos originais;',
                '3. Assumo integral responsabilidade pela veracidade das informações prestadas;',
                '4. Estou ciente de que a prestação de contas está sujeita à análise e aprovação do setor financeiro;',
                '5. Em caso de inconsistências, comprometo-me a regularizar a situação no prazo estipulado;',
                `6. O valor total adiantado foi de ${formatCurrencyBRL(advanceValue)};`,
                `7. O valor total gasto foi de ${formatCurrencyBRL(totalSpent)};`,
                `8. O saldo resultante é de ${formatCurrencyBRL(Math.abs(balance))} a ${balance >= 0 ? 'devolver' : 'receber'}.`,
                '',
                'Estou ciente de que a não apresentação dos comprovantes originais ou a prestação de',
                'contas em desacordo com as políticas da empresa poderá resultar em glosa dos valores',
                'e outras medidas cabíveis.'
            ]

            for (let i = 0; i < terms.length; i++) {
                const line = terms[i]
                
                if (yPosition > pageHeight - 45 && i < terms.length - 3) {
                    addFooter()
                    pdf.addPage()
                    pageCount++
                    addHeader()
                    yPosition = 45
                    
                    pdf.setTextColor(...primaryColor)
                    pdf.setFontSize(12)
                    pdf.setFont('helvetica', 'bold')
                    pdf.text('TERMO DE RESPONSABILIDADE (continuação)', margin, yPosition)
                    yPosition += 8
                    pdf.setTextColor(...secondaryColor)
                    pdf.setFontSize(9)
                }
                
                if (line === '') {
                    yPosition += 2
                } else {
                    pdf.text(line, margin, yPosition)
                    yPosition += 5
                }
            }

            yPosition += 10

            if (yPosition > pageHeight - 35) {
                addFooter()
                pdf.addPage()
                pageCount++
                addHeader()
                yPosition = 45
            }

            pdf.setDrawColor(...secondaryColor)
            pdf.setLineWidth(0.3)
            
            pdf.line(margin, yPosition, margin + 70, yPosition)
            pdf.line(pageWidth - margin - 70, yPosition, pageWidth - margin, yPosition)
            
            yPosition += 2
            
            pdf.setTextColor(...darkGray)
            pdf.setFontSize(8)
            pdf.setFont('helvetica', 'normal')
            pdf.text('Assinatura do Colaborador', margin, yPosition + 2)
            pdf.text('Assinatura do Financeiro', pageWidth - margin - 55, yPosition + 2)
            
            yPosition += 8
            
            pdf.setDrawColor(...lightGray)
            pdf.line(margin, yPosition, margin + 70, yPosition)
            pdf.line(pageWidth - margin - 70, yPosition, pageWidth - margin, yPosition)
            
            yPosition += 2
            
            pdf.setTextColor(...darkGray)
            pdf.setFontSize(7)
            pdf.setFont('helvetica', 'italic')
            pdf.text('Nome do Colaborador', margin, yPosition + 2)
            pdf.text('Nome do Responsável', pageWidth - margin - 55, yPosition + 2)
            
            yPosition += 8
            
            const today = new Date()
            const dateStr = today.toLocaleDateString('pt-BR')
            
            pdf.setDrawColor(...lightGray)
            pdf.line(margin, yPosition, margin + 50, yPosition)
            
            yPosition += 2
            
            pdf.setTextColor(...darkGray)
            pdf.setFontSize(7)
            pdf.setFont('helvetica', 'italic')
            pdf.text(`Local e data: ________, ${dateStr}`, margin, yPosition + 2)
            
            yPosition += 15
        }

        // Monta o PDF
        addHeader()
        addSummary()
        await addExpensesTable()
        await addReceipts()
        addTermsAndSignatures()
        addFooter()

        const fileName = `prestacao_contas_${new Date().toLocaleDateString('pt-BR').replace(/\//g, '_')}.pdf`
        pdf.save(fileName)

        setTimeout(() => {
            alert('✅ Prestação de contas gerada com sucesso!')
        }, 500)

    } catch (error) {
        console.error('Erro ao gerar PDF:', error)
        alert('❌ Erro ao gerar a prestação de contas.')
    } finally {
        showLoading(false)
    }
}

// Adiciona evento ao botão de PDF
if (generatePDFBtn) {
    generatePDFBtn.addEventListener('click', generateExpenseReport)
}

// Inicializa os displays
updateAdvanceDisplay()