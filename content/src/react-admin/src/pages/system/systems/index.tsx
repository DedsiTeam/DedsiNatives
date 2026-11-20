/**
 * @file 系统管理页面 (SystemManagement)
 * @description 直连 SystemApiService 与对应 DTO 类型 (SystemResultDto, CreateSystemInputDto, UpdateSystemInputDto)。
 * 基于通用的 CrudToolbar / CrudTable / useCrudTable / CopyableIdTag 组件实现高复用度布局与极简维护。
 */

import { useMemo, useState } from 'react';
import {
  Button,
  Descriptions,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Space,
  Tag,
  Tooltip,
  Avatar,
  message,
  type TableProps,
} from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';
import {
  SystemApiService,
  type CreateSystemInputDto,
  type SystemResultDto,
  type SystemRowResultDto,
  type UpdateSystemInputDto,
} from '../../../apiServices';
import {
  CopyableIdTag,
  CrudTable,
  CrudToolbar,
  useCrudTable,
} from '../../../components';
import styles from './index.module.css';

/** 根据系统名称生成固定的头像背景色 */
const getAvatarColor = (name: string): string => {
  const colors = [
    'var(--color-primary)',
    'var(--color-success)',
    'var(--color-warning-strong)',
    'var(--color-info)',
    'var(--color-purple)',
    'var(--color-pink)',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

/** 系统管理页面，负责系统列表查询及基础资料维护。 */
import { checkPermission } from '../../../components/Auth';
import { PERMISSIONS } from '../../../auth/permissions';

export default function SystemManagement() {
  const canCreate = checkPermission(PERMISSIONS.systems.create);
  const canUpdate = checkPermission(PERMISSIONS.systems.update);
  const canDelete = checkPermission(PERMISSIONS.systems.delete);
  // 1. 查询筛选状态
  const [draftName, setDraftName] = useState('');
  const [name, setName] = useState('');

  // 2. 新增 / 编辑弹窗状态
  const [editing, setEditing] = useState<SystemRowResultDto | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm<CreateSystemInputDto>();

  // 3. 详情弹窗状态
  const [detailOpen, setDetailOpen] = useState(false);
  const [detail, setDetail] = useState<SystemResultDto | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // 4. 通用 CRUD Hook 接管分页与数据加载
  const queryFilters = useMemo(() => ({ name: name || undefined }), [name]);

  const {
    items,
    loading,
    pagination,
    loadData,
    handleDelete,
  } = useCrudTable<SystemRowResultDto, { name?: string }>({
    fetchApi: SystemApiService.getPageList,
    deleteApi: SystemApiService.delete,
    filters: queryFilters,
  });

  /** 提交名称筛选 */
  const handleSearch = () => {
    setName(draftName.trim());
  };

  /** 重置搜索条件 */
  const handleResetSearch = () => {
    setDraftName('');
    setName('');
  };

  /** 打开新增或编辑系统表单。 */
  const openForm = (item?: SystemRowResultDto) => {
    setEditing(item ?? null);
    form.setFieldsValue(
      item
        ? { name: item.name, description: item.description ?? '', sort: item.sort }
        : { name: '', description: '', sort: 0 }
    );
    setModalOpen(true);
  };

  /** 提交系统创建或更新请求。 */
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      if (editing) {
        const input: UpdateSystemInputDto = values;
        await SystemApiService.update(editing.id, input);
        message.success('系统信息已更新');
      } else {
        const input: CreateSystemInputDto = values;
        await SystemApiService.create(input);
        message.success('系统已创建');
      }
      setModalOpen(false);
      form.resetFields();
      await loadData();
    } catch {
      // 表单校验失败由 AntD 自行展示提示
    } finally {
      setSubmitting(false);
    }
  };

  /** 加载系统详情 */
  const openDetail = async (item: SystemRowResultDto) => {
    setDetailOpen(true);
    setDetail(null);
    setDetailLoading(true);
    try {
      setDetail(await SystemApiService.getById(item.id));
    } catch {
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  // 5. 标准 Antd columns 定义（操作列保留完全自由度）
  const columns: TableProps<SystemRowResultDto>['columns'] = [
    {
      title: '系统标识与名称',
      key: 'name',
      width: 172,
      render: (_, record) => (
        <div className={styles.cellWrapper}>
          <div className={styles.cellInfo}>
            <span className={styles.cellTitle}>{record.name}</span>
          </div>
        </div>
      ),
    },
    {
      title: '系统 ID',
      dataIndex: 'id',
      key: 'id',
      width: 260,
      render: (id: string) => <CopyableIdTag id={id} label="系统 ID" />,
    },
    {
      title: '系统说明',
      width: 256,
      dataIndex: 'description',
      key: 'description',
      render: (value: string | null) =>
        value ? (
          <span style={{ color: 'var(--color-body)' }}>{value}</span>
        ) : (
          <Tag bordered={false} style={{ color: 'var(--color-placeholder)' }}>
            未填写
          </Tag>
        ),
    },
    {
      title: '展示排序',
      dataIndex: 'sort',
      key: 'sort',
      width: 96,
      render: (sort: number) => (
        <Tag color="blue" style={{ borderRadius: 10, fontWeight: 600 }}>
          {sort}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 224,
      fixed: 'right',
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title="查看系统详细信息">
            <Button
              type="text"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => void openDetail(record)}
              style={{ color: 'var(--color-primary)', fontWeight: 500 }}
            >
              详情
            </Button>
          </Tooltip>
          <Tooltip title="编辑系统资料">
            <Button
              type="text"
              icon={<EditOutlined />}
              hidden={!canUpdate}
              size="small"
              onClick={() => openForm(record)}
              style={{ color: 'var(--color-primary)', fontWeight: 500 }}
            >
              编辑
            </Button>
          </Tooltip>
          <Popconfirm
            title="确认删除该系统？"
            description="删除后系统数据将无法恢复。"
            okText="确定删除"
            cancelText="取消"
            okButtonProps={{ danger: true }}
            onConfirm={() => void handleDelete(record.id, '系统已删除')}
          >
            <Button type="text" danger icon={<DeleteOutlined />} size="small" hidden={!canDelete} style={{ fontWeight: 500 }}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.pageContainer}>
      {/* 1. 顶部检索工具栏 */}
      <CrudToolbar
        searchPlaceholder="按系统名称搜索..."
        searchValue={draftName}
        onSearchChange={setDraftName}
        onSearch={handleSearch}
        onReset={handleResetSearch}
        createButton={{
          text: '新增系统',
          hidden: !canCreate,
          onClick: () => openForm(),
        }}
      />

      {/* 2. 数据表格（自动注入统一规范的分页器） */}
      <CrudTable<SystemRowResultDto>
        rowKey="id"
        columns={columns}
        dataSource={items}
        loading={loading}
        pagination={pagination}
        emptyText="暂无系统数据"
        scroll={{ x: 1008 }}
      />

      {/* 3. 新增 / 编辑系统弹窗 Modal */}
      <Modal
        title={
          <Space size={8}>
            <AppstoreOutlined style={{ color: 'var(--color-primary)' }} />
            <span style={{ fontWeight: 700, fontSize: 16 }}>
              {editing ? `编辑系统: ${editing.name}` : '新增系统'}
            </span>
          </Space>
        }
        open={modalOpen}
        onOk={() => void handleSubmit()}
        onCancel={() => !submitting && setModalOpen(false)}
        confirmLoading={submitting}
        cancelButtonProps={{ disabled: submitting }}
        keyboard={!submitting}
        maskClosable={!submitting}
        okText="保存"
        cancelText="取消"
        className={styles.userModal}
        width={540}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="系统名称"
            rules={[{ required: true, message: '请输入系统名称' }]}
          >
            <Input className={styles.formControl} placeholder="例如：统一身份认证" />
          </Form.Item>
          <Form.Item name="description" label="系统说明">
            <Input.TextArea
              rows={3}
              placeholder="请输入系统说明及业务使用场景"
              style={{ borderRadius: 'var(--radius-btn)' }}
            />
          </Form.Item>
          <Form.Item
            name="sort"
            label="展示排序"
            rules={[{ required: true, message: '请输入排序数值' }]}
            style={{ marginBottom: 0 }}
          >
            <InputNumber
              precision={0}
              style={{ width: '100%', borderRadius: 'var(--radius-btn)' }}
              placeholder="数值越小排序越靠前"
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* 4. 系统详情 Modal */}
      <Modal
        title={
          <Space size={8}>
            <AppstoreOutlined style={{ color: 'var(--color-primary)' }} />
            <span style={{ fontWeight: 700, fontSize: 16 }}>系统详情</span>
          </Space>
        }
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        footer={null}
        width={500}
        className={styles.userModal}
      >
        {detailLoading ? (
          <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--color-muted)' }}>
            数据加载中...
          </div>
        ) : detail ? (
          <div style={{ paddingTop: 8 }}>
            <div className={styles.detailHeader}>
              <Avatar
                size={52}
                style={{
                  background: getAvatarColor(detail.name),
                  fontSize: 22,
                  fontWeight: 700,
                }}
              >
                {detail.name ? detail.name.charAt(0).toUpperCase() : 'S'}
              </Avatar>
              <div className={styles.detailHeaderInfo}>
                <span className={styles.detailHeaderName}>{detail.name}</span>
                <Tag color="blue" style={{ borderRadius: 10, width: 'fit-content' }}>
                  排序权重: {detail.sort}
                </Tag>
              </div>
            </div>

            <Descriptions
              column={1}
              bordered
              size="small"
              labelStyle={{
                width: 120,
                fontWeight: 600,
                color: 'var(--color-text-secondary)',
                backgroundColor: 'var(--color-surface-subtle)',
              }}
              contentStyle={{ color: 'var(--color-title)' }}
            >
              <Descriptions.Item label="系统 ID">
                <CopyableIdTag id={detail.id} label="系统 ID" />
              </Descriptions.Item>
              <Descriptions.Item label="系统名称">{detail.name}</Descriptions.Item>
              <Descriptions.Item label="展示排序">{detail.sort}</Descriptions.Item>
              <Descriptions.Item label="系统说明">
                {detail.description || '暂无说明'}
              </Descriptions.Item>
            </Descriptions>
          </div>
        ) : (
          <Empty description="无法加载系统详情" />
        )}
      </Modal>
    </div>
  );
}
