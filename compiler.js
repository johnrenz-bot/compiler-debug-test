$(document).ready(function() {
    const $editor = $("#editor"),
          $lineNumbers = $("#lineNumbers"),
          $quizOutput = $("#quizOutput"),
          $modal = $("#modal"),
          $overlay = $("#overlay"),
          $modalTitle = $("#modalTitle"),
          $modalText = $("#modalText");

    let quizIndex = 0, score = 0;

    $editor.on("input", function() {
        let code = $editor.text();
        $editor.html(syntaxHighlight(code));
        placeCaretAtEnd($editor[0]);
        updateLineNumbers(code);
    });

    function syntaxHighlight(code) {
        return code
            .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
            .replace(/(["'`].*?["'`])/g,'<span class="string">$1</span>')
            .replace(/\b(console|log|var|let|const|function|return|if|else|for|while|switch|case|break|default)\b/g,'<span class="keyword">$1</span>')
            .replace(/\b(true|false)\b/g,'<span class="boolean">$1</span>')
            .replace(/\b(null)\b/g,'<span class="null">$1</span>')
            .replace(/\b(undefined)\b/g,'<span class="undefined">$1</span>')
            .replace(/\b(\d+\.?\d*)\b/g,'<span class="number">$1</span>')
            .replace(/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*(?=\()/g,'<span class="function">$1</span>')
            .replace(/(\.[a-zA-Z_][a-zA-Z0-9_]*)/g,'<span class="property">$1</span>');
    }

    function placeCaretAtEnd(el) {
        el.focus();
        if(window.getSelection && document.createRange) {
            let range = document.createRange();
            range.selectNodeContents(el);
            range.collapse(false);
            let sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
        }
    }

    function updateLineNumbers(code) {
        $lineNumbers.empty();
        code.split("\n").forEach((_, i) => {
            $lineNumbers.append($("<span>").text(i + 1));
        });
    }

    window.runCode = function() {
        const code = $editor.text();
        const $output = $("#output");
        $output.text('');
        try {
            const originalLog = console.log;
            console.log = (...msgs) => msgs.forEach(m => $output.append(m + "\n"));
            new Function(code)();
            console.log = originalLog;
        } catch(e) {
            $output.text("Error: " + e.message);
        }
    };

    const questions = [
        { code: `let a=5;\nlet b=10;\nconsole.log(a+b);`, bugLine: 0, info: "No bug in this snippet" },
        { code: `function greet(name){\nreturn "Hello "+Name;\n}\nconsole.log(greet("John"));`, bugLine: 2, info: "Variable 'Name' is undefined, should be 'name'" },
        { code: `let nums=[1,2,3];\nconsole.log(nums.lenght);`, bugLine: 2, info: "Typo in property 'length'" },
        { code: `if(true){\nconsole.log("Yes");\n}else{\nconsole.log("No");`, bugLine: 5, info: "Missing closing brace for else block" },
        { code: `for(let i=0;i<3;i++){\nconsole.log(i);\n}`, bugLine: 0, info: "No bug in this snippet" }
    ];

    $("#startQuizBtn").on("click", function() {
        quizIndex = 0; score = 0; $quizOutput.empty();
        nextQuestion();
    });

    function nextQuestion() {
        if(quizIndex >= questions.length) {
            $quizOutput.html(`<div class="mt-4 text-center">Quiz Finished! Score: <span class="font-bold text-green-400">${score}</span>/${questions.length}</div>`);
            return;
        }
        const q = questions[quizIndex];
        $quizOutput.html(`<pre>${syntaxHighlight(q.code)}</pre>`);
        q.code.split("\n").forEach((_, i) => {
            $("<button>")
                .text(`Line ${i + 1}: Check this line`)
                .addClass("quiz-btn")
                .on("click", () => checkAnswer(i + 1, q.bugLine, q.info))
                .appendTo($quizOutput);
        });
        $("<button>")
            .text("No bug in this snippet")
            .addClass("quiz-btn")
            .on("click", () => checkAnswer(0, q.bugLine, q.info))
            .appendTo($quizOutput);
    }

    function checkAnswer(selected, correct, info) {
        if(selected === correct){ if(correct !== 0) score++; showModal("Correct!", info); }
        else showModal("Wrong!", correct === 0 ? "There is no bug in this snippet" : info);
        quizIndex++;
        setTimeout(nextQuestion, 200);
    }

    function showModal(title, text) {
        $modalTitle.text(title);
        $modalText.text(text);
        $modal.show();
        $overlay.show();
    }

    window.closeModal = function() { $modal.hide(); $overlay.hide(); }

    updateLineNumbers($editor.text());
});
