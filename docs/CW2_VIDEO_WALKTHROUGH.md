# COM661 CW2 录屏脚本

**BrainAge Connect · 目标时长 4 分 40 秒**。按下列时间段操作页面，英文口播可以直接念。余下 20 秒留给页面响应和切换，成片控制在 5 分钟内。

## 开录前准备

- 本机已启动 [Angular 前端](http://127.0.0.1:4200) 和 [演示 API](http://127.0.0.1:5001/api/v1/health)。Windows 阻止 MongoDB 服务启动，本次录制环境使用原 CW1 Flask API、Mongomock 内存数据库和 150 条合成样本。退出服务后演示数据会重置。英文介绍已经注明此情况。
- 两个独立 Edge 窗口已经登录管理员 `demo.admin` 和研究员 `demo.researcher`。管理员窗口停在 **Overview**，待审批账号 **CW2 Video Pending** 已准备且处于 **Pending / inactive**。按 Alt+Tab 切换窗口。
- 浏览器预开 DevTools 的 **Network**，选 **Fetch/XHR**，只展示请求路径、方法和状态。密码、Bearer 请求头和 `.env` 留在录屏画面之外。编辑器预开下文四个代码文件并定位到指定函数。
- 准备临时样本编号 `CW2-VIDEO-001`、备注 `Synthetic recording check.`。如果彩排遗留同名样本，先删掉或更换编号。为减少录屏打字，可提前准备要粘贴的字段。

## 1. 0:00–0:20 介绍项目

**页面**　BrainAge Connect → Overview

**操作**　停在概览，指向样本数和影像模态统计。

**确认画面**　Angular 页面显示已登录的工作区和数据概览。

**英文口播**

Hi, I’m Boyu Yuan. This is BrainAge Connect, my COM661 Coursework Two project. Researchers can review imaging metadata, maintain notes and explore supplied brain-age results. For this recording, the Flask API uses synthetic records in an in-memory MongoDB mock.

## 2. 0:20–0:48 浏览、搜索、筛选

**页面**　Samples

**操作**　先点 **Next**。在搜索框输入 `DEMO-` 并按 Enter，选择 **dMRI** 和 **Completed**。最后点 **Clear**。

**确认画面**　列表先切到第二页。筛选后停留一秒，让观众看清记录数和新的页码，再点 **Clear**。

**英文口播**

The registry fetches one page at a time. I can search by sample code and combine modality and status filters. Changing a filter returns me to page one, and the table displays the records and pagination returned by the API.

## 3. 0:48–1:42 创建、编辑、添加备注

**页面**　Samples → **New sample** → 样本详情

**操作**　填 **Sample code** 为 `CW2-VIDEO-001`、**Scan age** 为 `40`，勾选 **dMRI**，点 **Save sample**。详情页点 **Edit record**，将 **Description** 改成 `Synthetic demonstration record.`，点 **Save changes**。点 **Add note**，粘贴准备好的备注，再点 **Save note**。

**确认画面**　每次保存后停留一秒。依次指出同一条样本的编号、新描述和新备注。保留详情页标签，后面还会回到这里删除该记录。

**英文口播**

I’ll create a temporary sample with a scan age and a modality. The form validates the required fields, and the API returns the new record. I can then edit its description and save a research note under the same sample.

## 4. 1:42–2:18 查看分析与导出 CSV

**页面**　样本详情 → Analytics

**操作**　从 Samples 搜索 `DEMO-0002` 并点 **Open**，指给观众看估计值和与扫描年龄的差值。随后打开 **Analytics**，在 **Maturity model version** 输入 `fixture-v1`，点 **Apply filters**，再点 **Export CSV**。

**确认画面**　看到已有分析结果、Maturity 表，以及浏览器下载的 `brainage-cohorts.csv`。

**英文口播**

The sample detail shows supplied age estimates and the age difference calculated by the API. In Analytics, this model filter applies to maturity results. The other tables show cohort and paired-modality summaries, and Export CSV downloads the cohort data.

## 5. 2:18–3:00 展示权限并清理演示数据

**页面**　研究员会话 → 管理员的 **Administration** → 临时样本详情

**操作**　在研究员会话的地址栏访问 `http://127.0.0.1:4200/admin`，展示跳到 Overview。切回管理员会话，在 **Administration** 点待审批演示账号旁的 **Activate**，在 Network 请求列表短暂停留于 `PUT`。返回本次创建的 `CW2-VIDEO-001`，点 **Delete** 并确认。

**确认画面**　研究员跳回 **Overview**。管理员页面的账号状态变为 **Active**，请求列表显示 `PUT` 和实际状态码。完成删除后，用临时编号再搜一次，让观众看到空结果。

**英文口播**

A researcher is redirected away from Administration. An administrator can open the account list and approve a pending account through a PUT request. Finally, I delete the temporary sample. The confirmation explains that its embedded notes and analyses will also be removed.

## 6. 3:00–3:38 代码讲解一，查询和分页

**页面**　编辑器 → `sample-list.component.ts` → `sample.service.ts`

**操作**　放大编辑器字体，展示 `applyFilters()` 与 `load()`，再切到 `SampleService.list()`。用鼠标依次指出页码重置、`ApiService.params()`、`Paginated<Sample>` 和组件读取的 `data`、`pagination`。

**确认画面**　一条从筛选操作到 HTTP 查询再到表格更新的完整链路。

**英文口播**

The filter I applied earlier starts here in applyFilters. It resets the page before calling load. SampleService then sends the filter object as query parameters. I used a typed paginated response so the component can read both the sample rows and the page count from a single request. The server filters the records before returning a page, so the browser only needs the rows it will display.

## 7. 3:38–4:12 代码讲解二，表单写入和认证

**页面**　编辑器 → `sample-form.component.ts` → `auth.interceptor.ts`

**操作**　展示 `payload()` 的字段列表及对导入样本的处理，然后指出 `submit()` 的创建和编辑分支。切到 `authInterceptor`，展示 Bearer 请求头和 `401` 后清理会话的代码。

**确认画面**　能看清 POST/PATCH 的分支和认证拦截器的处理路径。

**英文口播**

This is the form I used to create and edit the demo sample. The edit view receives a record with server-managed fields, so payload selects the fields that can be written. For imported records it leaves out the sample code and modality flags. Submit chooses POST or PATCH using the record ID. The interceptor handles the shared authentication header, while the API checks who can change the record.

## 8. 4:12–4:28 展示测试

**页面**　项目终端 → 本机测试结果

**操作**　本机已重新运行 Vitest。打开 VS Code 中预先准备好的 [CW2_Recording_Test_Run.txt](../output/cw2/CW2_Recording_Test_Run.txt)，展示测试总数和管理员 PUT 用例。

**确认画面**　当前交付版本的预期结果为 **5 个测试文件、8 项通过**。终端实际结果与口播一致。

**英文口播**

Vitest checks the requests behind these screens. Here is the account activation test for PUT, and the run shows eight passing tests.

## 9. 4:28–4:40 结束与 AI 使用说明

**页面**　BrainAge Connect → Overview

**操作**　回到应用概览，录完后检查总时长。

**英文口播**

I used Codex to assist with development, troubleshooting, testing, and documentation. Thank you for watching.

## 录屏时可放在屏幕上的 API 路径

| 界面操作 | HTTP 请求 |
|---|---|
| 登录 | `POST /api/v1/auth/login` |
| 样本列表 | `GET /api/v1/samples?q=DEMO-&modality=dmri&status=completed&page=1&page_size=10` |
| 样本详情 | `GET /api/v1/samples/{id}` |
| 创建、编辑、删除样本 | `POST /api/v1/samples` · `PATCH /api/v1/samples/{id}` · `DELETE /api/v1/samples/{id}` |
| 添加备注 | `POST /api/v1/samples/{id}/notes` |
| 筛选成熟度、导出 CSV | `GET /api/v1/statistics/maturity?model_version=fixture-v1&group_by=age_group` · `GET /api/v1/exports/cohorts?format=csv` |
| 激活账号 | `PUT /api/v1/users/{user_id}` |

彩排如超时，缩短 Analytics 的停留时间和测试展示，保留应用介绍、浏览器操作和两段代码讲解。正式录制前用秒表走一遍。若页面没有出现预期结果，先检查再重录对应段落。录制完成后，可把演示账号恢复到待审批状态。
