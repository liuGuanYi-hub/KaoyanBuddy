package com.kaoyanbuddy.service;

import com.kaoyanbuddy.dto.AiChatResponse;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class AiService {

    private final ObjectProvider<ChatModel> chatModelProvider;
    private final String apiKey;
    private final String modelMode;

    public AiService(ObjectProvider<ChatModel> chatModelProvider,
                     @Value("${spring.ai.deepseek.api-key:}") String apiKey,
                     @Value("${spring.ai.model.chat:none}") String modelMode) {
        this.chatModelProvider = chatModelProvider;
        this.apiKey = apiKey;
        this.modelMode = modelMode;
    }

    public AiChatResponse chat(String message) {
        ChatModel chatModel = chatModelProvider.getIfAvailable();
        if (chatModel == null || !"deepseek".equalsIgnoreCase(modelMode) || !StringUtils.hasText(apiKey)) {
            return new AiChatResponse(fallbackAnswer(message), true);
        }

        try {
            String prompt = """
                    你是 KaoyanBuddy 的考研规划助手。请用中文回答，风格具体、务实、可执行。
                    请围绕用户的具体问题给出结构化方案（包含核心诊断、分时段可执行时间块、晚间复盘闭环），篇幅控制在 450～550 字左右。
                    用户问题：
                    %s
                    """.formatted(message);
            return new AiChatResponse(chatModel.call(prompt), false);
        } catch (RuntimeException ex) {
            return new AiChatResponse(fallbackAnswer(message), true);
        }
    }

    private String fallbackAnswer(String message) {
        return """
                已收到你的问题：“%s”。当前后端未启用 DeepSeek 模型，为你提供一套结构化本地备考建议：

                一、核心诊断与思路：备考卡顿往往源于同时推进多个方向导致注意力分散。建议先将手头目标切分为“今日必保底、重点突破、错题回看”三层，不要在疲惫时段硬啃陌生难题，而是让每个 30～60 分钟时间块都对应一个可验收的具体产出（例如完成 2 篇阅读精读或梳理 1 章知识骨架）。

                二、可执行时间块拆解：
                1）高能聚焦块（50 分钟）：把头脑最清醒的时段留给核心拉分项或薄弱题型，严格限时作答并标记停顿超过 3 分钟的卡点位置。
                2）归因整理块（40 分钟）：核对答案时不要只看解析看懂，要把失分原因明确归为“概念模糊、思路断点、计算/审题失误”三类，浓缩成 2～3 条可复用的破题触发条件。
                3）滚动巩固块（30 分钟）：针对当天暴露的薄弱点找 2 道同型变式题限时重练，或合上书脱稿默写核心脉络，验证自己已真正独立掌握。

                三、晚间复盘闭环：在看板及时打卡完成状态与实际投入分钟，再用 15 分钟遮住解析重测白天错题，据此动态调整明日时间块长度与优先级。配置 DEEPSEEK_API_KEY 并设置 SPRING_AI_MODEL_CHAT=deepseek 后可启用实时大模型深度答复。
                """.formatted(message).trim();
    }
}
