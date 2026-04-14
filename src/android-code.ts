export const SHELL_SCRIPTS = {
  setup: `#!/system/bin/sh
# Enable IP Forwarding
echo 1 > /proc/sys/net/ipv4/ip_forward

# Define Routing Tables
# 100 isp1
# 101 isp2

# Setup Table 100 (ISP 1)
ip route flush table 100
ip route add default via $GW1 dev wlan0 table 100

# Setup Table 101 (ISP 2)
ip route flush table 101
ip route add default via $GW2 dev wlan0 table 101

# Load Balancing via iptables marking
iptables -t mangle -F PREROUTING
iptables -t mangle -A PREROUTING -i ap0 -m state --state NEW -m statistic --mode nth --every 2 --packet 0 -j MARK --set-mark 0x64
iptables -t mangle -A PREROUTING -i ap0 -m state --state NEW -m statistic --mode nth --every 2 --packet 1 -j MARK --set-mark 0x65

# NAT
iptables -t nat -A POSTROUTING -o wlan0 -j MASQUERADE`,

  detectGateways: `#!/system/bin/sh
# Detect default gateways from main routing table
ip route show | grep default | awk '{print $3}'`
};

export const KOTLIN_CODE = {
  service: `package com.netmaster.pro.service

import android.app.*
import android.content.Intent
import android.os.IBinder
import android.util.Log
import java.io.BufferedReader
import java.io.DataOutputStream
import java.io.InputStreamReader
import java.util.*

class NetworkMonitorService : Service() {

    private val timer = Timer()
    private var gateway1 = "192.168.100.100"
    private var gateway2 = "192.168.100.1"
    
    private var isp1Alive = true
    private var isp2Alive = true

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        intent?.getStringExtra("GW1")?.let { gateway1 = it }
        intent?.getStringExtra("GW2")?.let { gateway2 = it }
        
        startForeground(1, createNotification("Monitoring Active"))
        autoDetectGateways()
        scheduleMonitoring()
        return START_STICKY
    }

    private fun autoDetectGateways() {
        try {
            val process = Runtime.getRuntime().exec("ip route show")
            val reader = BufferedReader(InputStreamReader(process.inputStream))
            val gateways = mutableListOf<String>()
            reader.forEachLine { line ->
                if (line.contains("default via")) {
                    val parts = line.split(" ")
                    if (parts.size > 2) gateways.add(parts[2])
                }
            }
            if (gateways.isNotEmpty()) {
                Log.d("NetMaster", "Detected Gateways: $gateways")
                // Logic to assign detected IPs to GW1/GW2
            }
        } catch (e: Exception) {
            Log.e("NetMaster", "Detection failed", e)
        }
    }

    private fun scheduleMonitoring() {
        timer.scheduleAtFixedRate(object : TimerTask() {
            override fun run() {
                val latency1 = measureLatency(gateway1)
                val latency2 = measureLatency(gateway2)

                val status1 = latency1 != -1L
                val status2 = latency2 != -1L

                if (status1 != isp1Alive || status2 != isp2Alive) {
                    isp1Alive = status1
                    isp2Alive = status2
                    handleFailover(isp1Alive, isp2Alive)
                }
                
                broadcastMetrics(latency1, latency2)
            }
        }, 0, 3000)
    }

    private fun measureLatency(ip: String): Long {
        val start = System.currentTimeMillis()
        return try {
            val process = Runtime.getRuntime().exec("ping -c 1 -W 1 $ip")
            if (process.waitFor() == 0) System.currentTimeMillis() - start else -1L
        } catch (e: Exception) {
            -1L
        }
    }

    private fun handleFailover(isp1: Boolean, isp2: Boolean) {
        val commands = mutableListOf<String>()
        if (!isp1 && isp2) {
            sendAlert("ISP 1 Failed! Switching to ISP 2")
            commands.add("ip rule add from all table 101 pref 10")
        } else if (isp1 && !isp2) {
            sendAlert("ISP 2 Failed! Switching to ISP 1")
            commands.add("ip rule add from all table 100 pref 10")
        } else if (isp1 && isp2) {
            sendAlert("Both ISPs Restored. Resuming Load Balance")
            commands.add("ip rule del from all pref 10 2>/dev/null")
        }
        executeAsRoot(commands)
    }

    private fun broadcastMetrics(l1: Long, l2: Long) {
        val intent = Intent("com.netmaster.METRICS_UPDATE")
        intent.putExtra("L1", l1)
        intent.putExtra("L2", l2)
        sendBroadcast(intent)
    }

    private fun sendAlert(msg: String) {
        val nm = getSystemService(NotificationManager::class.java)
        nm.notify(2, createNotification(msg))
    }

    private fun executeAsRoot(commands: List<String>) {
        try {
            val p = Runtime.getRuntime().exec("su")
            val os = DataOutputStream(p.outputStream)
            for (cmd in commands) {
                os.writeBytes("$cmd\\n")
            }
            os.writeBytes("exit\\n")
            os.flush()
            p.waitFor()
        } catch (e: Exception) {
            Log.e("NetMaster", "Root failed", e)
        }
    }

    private fun createNotification(text: String): Notification {
        val channelId = "netmaster_alerts"
        val channel = NotificationChannel(channelId, "NetMaster", NotificationManager.IMPORTANCE_HIGH)
        getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        return Notification.Builder(this, channelId)
            .setContentTitle("NetMaster Pro")
            .setContentText(text)
            .setSmallIcon(android.R.drawable.ic_dialog_alert)
            .build()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}`,
  manifest: `<!-- Permissions same as before + POST_NOTIFICATIONS for API 33+ -->
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />`
};
