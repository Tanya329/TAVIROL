<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $message = $input['message'] ?? '';

    if (empty($message)) {
        echo json_encode(["status" => "error", "message" => "Wiadomość jest pusta"]);
        exit;
    }
    $botToken = "8855134124:AAGTYYde1lGLy1yV6eFtHlZ2l0MCmi-8Tvg";[cite: 4]
    $chatId = "5735338032";[cite: 4]

    $url = "https://api.telegram.org/bot{$botToken}/sendMessage";
    
    $data = [
        'chat_id' => $chatId,
        'text' => $message,
        'parse_mode' => 'HTML'
    ];

    $options = [
        'http' => [
            'header'  => "Content-type: application/x-www-form-urlencoded\r\n",
            'method'  => 'POST',
            'content' => http_build_query($data)
        ]
    ];
    
    $context  = stream_context_create($options);
    $result = @file_get_contents($url, false, $context);

    if ($result === FALSE) {
        echo json_encode(["status" => "error", "message" => "Błąd wysyłania do Telegrama"]);
    } else {
        echo json_encode(["status" => "success"]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Metoda niedozwolona"]);
}
?>